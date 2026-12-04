export function EmptyState({ message }: { message: string }) {
  return (
    <p className="text-muted-foreground rounded-xl border border-dashed p-10 text-center">
      {message}
    </p>
  )
}
