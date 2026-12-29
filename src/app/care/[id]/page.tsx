import { notFound } from "next/navigation";
import { getProfileData } from "@/lib/careProfiles";
import CareProfileContent from "./CareProfileContent";

export default async function CareProfilePage({ params }: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const key = id === "mum" ? "margaret-wilson" : id === "dad" ? "robert-wilson" : id;
  const profile = await getProfileData(key);
  if (!profile || profile.id !== key) notFound();
  return <CareProfileContent key={key} initialProfile={profile} />;
}
