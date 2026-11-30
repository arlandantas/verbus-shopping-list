import { BottomSheet } from '@/components/m3/BottomSheet'
import { Switch } from '@/components/m3/Switch'
import { SegmentedButton } from '@/components/m3/SegmentedButton'
import { strings } from '@/strings'
import { vibrateSupported, wakeLockSupported, type useListPrefs } from './useListPrefs'

/** Bottom sheet with the per-device list preferences (S-160). */
export function ListPrefsSheet({
  prefs,
  historyOn = true,
  onClose,
}: {
  prefs: ReturnType<typeof useListPrefs>
  /** History off hides the switches that only matter with a cart (ADR-0040). */
  historyOn?: boolean
  onClose: () => void
}) {
  const t = strings.listPrefs
  const awakeOk = wakeLockSupported()
  const vibrateOk = vibrateSupported()
  return (
    <BottomSheet open title={t.title} onClose={onClose}>
      <div className="flex flex-col gap-2 px-4 pb-4">
        {historyOn && (
          <>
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
          </>
        )}
        <Switch
          label={t.groupByCategory}
          checked={prefs.groupByCategory}
          onChange={(e) => prefs.setGroupByCategory(e.target.checked)}
        />
        <SegmentedButton
          label={t.sort}
          options={[
            { value: 'added', label: t.sortAdded },
            { value: 'alpha', label: t.sortAlpha },
            { value: 'tag', label: t.sortTag },
          ]}
          value={prefs.sort}
          onChange={prefs.setSort}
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
        <div>
          <Switch
            label={t.vibrate}
            checked={prefs.vibrate}
            disabled={!vibrateOk}
            onChange={(e) => prefs.setVibrate(e.target.checked)}
          />
          {!vibrateOk && (
            <p className="m-0 text-sm text-on-surface-variant">{t.vibrateUnavailable}</p>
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
