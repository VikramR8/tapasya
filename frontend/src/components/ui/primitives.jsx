import { cn } from "@/lib/utils"

export function Card({ className, ...props }) {
  return <div className={cn("surface-card", className)} {...props} />
}

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-lg border border-input bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/75 transition-colors focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/15 focus-visible:outline-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "h-9 rounded-lg border border-input bg-card px-3 pr-8 text-xs font-medium text-foreground transition-colors focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/15 focus-visible:outline-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full resize-y rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/75 transition-colors focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/15 focus-visible:outline-none",
        className
      )}
      {...props}
    />
  )
}
