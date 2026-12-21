import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { DAY_LABELS, DAYS, type DayOfWeek, type ScheduleSlot } from '@/types/api'

/**
 * The weekly timetable of a class: one row per slot (day, start, end). The whole list is sent
 * to the backend on save and replaces the old timetable.
 */
export function ScheduleEditor({ slots, onChange, error }: { slots: ScheduleSlot[]; onChange: (slots: ScheduleSlot[]) => void; error?: string }) {
  function update(index: number, change: Partial<ScheduleSlot>) {
    onChange(slots.map((slot, i) => (i === index ? { ...slot, ...change } : slot)))
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Weekly timetable</legend>
      {slots.map((slot, index) => (
        <div key={index} className="flex flex-wrap items-center gap-2">
          <NativeSelect
            aria-label="Day"
            value={slot.dayOfWeek}
            onChange={(e) => update(index, { dayOfWeek: e.target.value as DayOfWeek })}
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {DAY_LABELS[day]}
              </option>
            ))}
          </NativeSelect>
          <Input
            aria-label="Starts"
            type="time"
            required
            className="w-32"
            value={slot.startTime}
            onChange={(e) => update(index, { startTime: e.target.value })}
          />
          <span className="text-muted-foreground">to</span>
          <Input
            aria-label="Ends"
            type="time"
            required
            className="w-32"
            value={slot.endTime}
            onChange={(e) => update(index, { endTime: e.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove slot"
            disabled={slots.length === 1}
            onClick={() => onChange(slots.filter((_, i) => i !== index))}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...slots, { dayOfWeek: 'SATURDAY', startTime: '08:00', endTime: '10:00' }])}
      >
        <Plus />
        Add slot
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </fieldset>
  )
}
