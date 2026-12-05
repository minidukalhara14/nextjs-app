import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment variables."
  );
}

const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

export default async function uploadMedia(
  file: File,
  bucketName = "products"
): Promise<string> {
  if (!file) {
    throw new Error("No file provided for upload.");
  }

  const fileExt = file.name.split(".").pop() || "bin";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
  const filePath = `uploads/${uniqueName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucketName)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload media to Supabase.");
  }

  const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);

  if (!data?.publicUrl) {
    throw new Error("Could not retrieve public URL for uploaded media.");
  }

  return data.publicUrl;
}