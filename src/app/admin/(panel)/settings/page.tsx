import { getSettings } from "@/lib/queries";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div>
      <h1 className="font-display text-4xl">Shop details</h1>
      <p className="mt-2 mb-6 max-w-xl text-sm text-cocoa">Phone, WhatsApp, social links, hours, delivery fees and the about story all update the public site.</p>
      <SettingsForm settings={settings} />
    </div>
  );
}
