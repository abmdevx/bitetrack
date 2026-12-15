import { File } from "expo-file-system";
import { Platform } from "react-native";

import { supabase } from "@/config/supabase";
import { fromAuthError, fromDatabaseError } from "@/services/supabaseErrors";
import type { Meal, MealInput, MealType } from "@/types/meal";
import { ApiError } from "@/utils/ApiError";
import { asyncHandler } from "@/utils/asyncHandler";

/** A row of the `meals` table, as Supabase returns it. */
type MealRow = {
  id: string;
  name: string;
  type: MealType;
  eaten_on: string; // "2026-12-10"
  eaten_at: string; // "08:15:00"
  notes: string | null;
  image_path: string | null;
};

const IMAGE_BUCKET = "meal-images";
const SIGNED_URL_EXPIRY_SECONDS = 60 * 60 * 24 * 7;
const COLUMNS = "id, name, type, eaten_on, eaten_at, notes, image_path";

/** Database row -> the Meal shape the app uses. */
export function rowToMeal(row: MealRow, imageUri?: string): Meal {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    date: row.eaten_on,
    time: row.eaten_at.slice(0, 5), // Postgres returns "08:15:00", the app uses "08:15"
    notes: row.notes ?? undefined,
    imagePath: row.image_path ?? undefined,
    imageUri,
  };
}

/** App input -> the columns to write. `user_id` is filled in by the database. */
export function mealToRow(input: MealInput, imagePath: string | null) {
  return {
    name: input.name.trim(),
    type: input.type,
    eaten_on: input.date,
    eaten_at: input.time,
    notes: input.notes?.trim() || null,
    image_path: imagePath,
  };
}

function getImageFileType(uri: string): { extension: string; contentType: string } {
  const extension = uri.split(/[?#]/)[0]?.match(/\.([^.\\/]+)$/)?.[1]?.toLowerCase();
  const knownTypes: Record<string, { extension: string; contentType: string }> = {
    jpeg: { extension: "jpg", contentType: "image/jpeg" },
    jpg: { extension: "jpg", contentType: "image/jpeg" },
    png: { extension: "png", contentType: "image/png" },
    webp: { extension: "webp", contentType: "image/webp" },
    heic: { extension: "heic", contentType: "image/heic" },
    heif: { extension: "heif", contentType: "image/heif" },
  };

  return (extension && knownTypes[extension]) || {
    extension: "jpg",
    contentType: "image/jpeg",
  };
}

function isLocalImageUri(uri: string): boolean {
  return /^(file|content|blob|data):/i.test(uri);
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw fromAuthError(error);
  if (!data.session?.user.id) {
    throw new ApiError("Please sign in again before saving a meal photo.", "not_authenticated");
  }
  return data.session.user.id;
}

async function getImageBytes(
  uri: string,
  fallbackContentType: string,
): Promise<{ body: ArrayBuffer; contentType: string }> {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new ApiError("The selected meal photo could not be read.", "image_read_failed");
    }

    const image = await response.blob();
    return {
      body: await image.arrayBuffer(),
      contentType: image.type || fallbackContentType,
    };
  }

  return {
    body: await new File(uri).arrayBuffer(),
    contentType: fallbackContentType,
  };
}

async function uploadMealImage(uri: string): Promise<string> {
  if (!isLocalImageUri(uri)) {
    throw new ApiError("Choose a photo from this device to upload.", "invalid_image_uri");
  }

  const userId = await getCurrentUserId();
  const fileType = getImageFileType(uri);
  const imagePath = `${userId}/meals/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.${fileType.extension}`;
  const { body, contentType } = await getImageBytes(uri, fileType.contentType);

  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(imagePath, body, {
    cacheControl: "3600",
    contentType,
    upsert: false,
  });
  if (error) {
    if (typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
    throw new ApiError("The meal photo could not be uploaded. Please try again.", "image_upload_failed");
  }

  return imagePath;
}

async function createSignedImageUri(imagePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrl(imagePath, SIGNED_URL_EXPIRY_SECONDS);
  if (error || !data?.signedUrl) {
    if (error && typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
    throw new ApiError("The meal photo could not be loaded. Please try again.", "image_url_failed");
  }

  return data.signedUrl;
}

async function mealsWithSignedImages(rows: MealRow[]): Promise<Meal[]> {
  const paths = [...new Set(rows.flatMap((row) => (row.image_path ? [row.image_path] : [])))];
  if (paths.length === 0) return rows.map((row) => rowToMeal(row));

  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_EXPIRY_SECONDS);
  if (error) {
    if (typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
    throw new ApiError("Meal photos could not be loaded. Please try again.", "image_url_failed");
  }

  const signedUrls = new Map<string, string>();
  for (const result of data) {
    if (result.error || !result.path || !result.signedUrl) {
      if (result.error && typeof __DEV__ !== "undefined" && __DEV__) {
        console.error(result.error);
      }
      throw new ApiError("A meal photo could not be loaded. Please try again.", "image_url_failed");
    }
    signedUrls.set(result.path, result.signedUrl);
  }

  return rows.map((row) => {
    const imageUri = row.image_path ? signedUrls.get(row.image_path) : undefined;
    if (row.image_path && !imageUri) {
      throw new ApiError("A meal photo could not be loaded. Please try again.", "image_url_failed");
    }
    return rowToMeal(row, imageUri);
  });
}

async function removeStoredImage(imagePath: string): Promise<void> {
  const { error } = await supabase.storage.from(IMAGE_BUCKET).remove([imagePath]);
  if (error) {
    if (typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
    throw new ApiError("The old meal photo could not be removed.", "image_remove_failed");
  }
}

async function removeStoredImageAfterWrite(imagePath: string): Promise<void> {
  try {
    await removeStoredImage(imagePath);
  } catch (error) {
    console.error("Could not clean up an unused meal photo.", error);
  }
}

/** All of the signed-in user's meals, newest first. */
export const listMeals = asyncHandler(async (): Promise<Meal[]> => {
  const { data, error } = await supabase
    .from("meals")
    .select(COLUMNS)
    .order("eaten_on", { ascending: false })
    .order("eaten_at", { ascending: false });
  if (error) throw fromDatabaseError(error);

  return mealsWithSignedImages(data as MealRow[]);
});

export const createMeal = asyncHandler(async (input: MealInput): Promise<Meal> => {
  let imagePath: string | undefined;

  try {
    let imageUri: string | undefined;
    if (input.imageUri) {
      imagePath = await uploadMealImage(input.imageUri);
      imageUri = await createSignedImageUri(imagePath);
    }

    const { data, error } = await supabase
      .from("meals")
      .insert(mealToRow(input, imagePath ?? null))
      .select(COLUMNS)
      .single();
    if (error) throw fromDatabaseError(error);

    return rowToMeal(data as MealRow, imageUri);
  } catch (error) {
    if (imagePath) await removeStoredImageAfterWrite(imagePath);
    throw error;
  }
});

export const updateMeal = asyncHandler(async (id: string, input: MealInput): Promise<Meal> => {
  const { data: current, error: currentError } = await supabase
    .from("meals")
    .select("image_path")
    .eq("id", id)
    .single();
  if (currentError) throw fromDatabaseError(currentError);

  const previousImagePath = (current as Pick<MealRow, "image_path">).image_path;
  let nextImagePath = previousImagePath;
  let imageUri: string | undefined;
  let uploadedImagePath: string | undefined;

  if (!input.imageUri) {
    nextImagePath = null;
  } else if (isLocalImageUri(input.imageUri)) {
    uploadedImagePath = await uploadMealImage(input.imageUri);
    nextImagePath = uploadedImagePath;
    try {
      imageUri = await createSignedImageUri(uploadedImagePath);
    } catch (error) {
      await removeStoredImageAfterWrite(uploadedImagePath);
      throw error;
    }
  } else if (previousImagePath) {
    imageUri = await createSignedImageUri(previousImagePath);
  } else {
    throw new ApiError("The meal photo reference is missing. Choose the photo again.", "image_path_missing");
  }

  let data;
  try {
    const response = await supabase
      .from("meals")
      .update(mealToRow(input, nextImagePath))
      .eq("id", id)
      .select(COLUMNS)
      .single();
    if (response.error) throw fromDatabaseError(response.error);
    data = response.data;
  } catch (error) {
    if (uploadedImagePath) await removeStoredImageAfterWrite(uploadedImagePath);
    throw error;
  }

  if (previousImagePath && previousImagePath !== nextImagePath) {
    await removeStoredImageAfterWrite(previousImagePath);
  }

  return rowToMeal(data as MealRow, imageUri);
});

export const deleteMeal = asyncHandler(async (id: string) => {
  const { data: meal, error: selectError } = await supabase
    .from("meals")
    .select("image_path")
    .eq("id", id)
    .single();
  if (selectError) throw fromDatabaseError(selectError);

  const { error } = await supabase.from("meals").delete().eq("id", id);
  if (error) throw fromDatabaseError(error);

  const imagePath = (meal as Pick<MealRow, "image_path">).image_path;
  if (imagePath) await removeStoredImageAfterWrite(imagePath);
});