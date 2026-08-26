import { PresetList } from '@/components/presets/preset-list';

export default function PresetsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Presets</h1>
        <p className="text-muted-foreground">
          Save and manage your common UTM configurations
        </p>
      </div>

      <PresetList />
    </div>
  );
}
