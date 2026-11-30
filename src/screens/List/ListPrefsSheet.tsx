import { BottomSheet } from '@/components/m3/BottomSheet'
import { Switch } from '@/components/m3/Switch'
import { strings } from '@/strings'
import { wakeLockSupported, type useListPrefs } from './useListPrefs'

/** Bottom sheet with the per-device list preferences (S-160). */
export function ListPrefsSheet({
  prefs,
  onClose,
}: {
  prefs: ReturnType<typeof useListPrefs>
  onClose: () => void
}) {
  const t = strings.listPrefs
  const awakeOk = wakeLockSupported()
  return (
    <BottomSheet open title={t.title} onClose={onClose}>
      <div className="flex flex-col gap-2 px-4 pb-4">
        <Switch
          label={t.showChecked}
          checked={prefs.showChecked}
          onChange={(e) => prefs.setShowChecked(e.target.checked)}
        />
        <Switch
          label={t.showProgress}
          checked={prefs.showProgress}
          onChange={(e) => prefs.setShowProgress(e.target.checked)}
        />
        <div>
          <Switch
            label={t.keepAwake}
            checked={prefs.keepAwake}
            disabled={!awakeOk}
            onChange={(e) => prefs.setKeepAwake(e.target.checked)}
          />
          {!awakeOk && (
            <p className="m-0 text-sm text-on-surface-variant">{t.keepAwakeUnavailable}</p>
          )}
        </div>
        <Switch
          label={t.showTags}
          checked={prefs.showTags}
          onChange={(e) => prefs.setShowTags(e.target.checked)}
        />
        <Switch
          label={t.showQuantities}
          checked={prefs.showQuantities}
          onChange={(e) => prefs.setShowQuantities(e.target.checked)}
        />
        <p className="m-0 text-sm text-on-surface-variant">{t.deviceOnly}</p>
      </div>
    </BottomSheet>
  )
}
