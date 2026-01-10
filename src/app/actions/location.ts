"use server";

export async function reverseGeocode(lat: number, lon: number) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MehtaMobiles/1.0",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch address");
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return { success: false, error: "Failed to fetch address" };
  }
}
