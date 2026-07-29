"use client"

interface AmountInputProps {
  value: string
  onChange: (val: string) => void
  label?: string
  placeholder?: string
  max?: string
  disabled?: boolean
  symbol?: string
}

export function AmountInput({
  value,
  onChange,
  label = "Amount",
  placeholder = "0.0",
  max,
  disabled,
  symbol,
}: AmountInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-white/50 font-medium">{label}</label>
        {max && (
          <button
            onClick={() => onChange(max)}
            className="text-xs text-purple-400 hover:text-purple-300 font-medium"
          >
            Max
          </button>
        )}
      </div>
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            const v = e.target.value
            if (/^\d*\.?\d*$/.test(v)) onChange(v)
          }}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-lg font-light placeholder:text-white/20 focus:outline-none focus:border-purple-500/40 focus:bg-white/[0.06] transition-all disabled:opacity-50"
        />
        {symbol && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-white/30 font-medium">
            {symbol}
          </span>
        )}
      </div>
    </div>
  )
}
