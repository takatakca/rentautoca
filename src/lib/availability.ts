import { supabase } from "@/integrations/supabase/client";

export async function getUnavailableCarIds(carIds: string[], start: Date, end: Date) {
  const { data, error } = await supabase
    .from("availability_public")
    .select("car_id")
    .in("car_id", carIds)
    .lt("start_at", end.toISOString())
    .gt("end_at", start.toISOString());

  if (error) throw error;
  if (!data) throw new Error("Availability data is missing");
  return new Set(data.map((block) => block.car_id));
}
