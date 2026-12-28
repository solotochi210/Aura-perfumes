import { DeliveryRatesForm } from "@/components/admin/delivery-rates-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { getDeliveryRates, ratesByState } from "@/lib/delivery";
import { getPublicSettings } from "@/lib/settings";

export default async function SettingsPage() {
  const [settings, rates] = await Promise.all([getPublicSettings(), getDeliveryRates()]);
  return (
    <div className="space-y-12">
      <header>
        <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">House</p>
        <h1 className="font-serif text-4xl">Settings</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          These details appear on the shop, on bank-transfer checkout, and on invoices and receipts.
          Bank transfer stays hidden until account name, bank name, and account number are saved.
        </p>
      </header>
      <SettingsForm settings={settings} />
      <section>
        <h2 className="font-serif text-3xl">Delivery fees by state</h2>
        <div className="mt-6">
          <DeliveryRatesForm rates={ratesByState(rates)} fallbackFee={settings.deliveryFee} />
        </div>
      </section>
    </div>
  );
}
