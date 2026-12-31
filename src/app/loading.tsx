export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-primary/15 border-t-primary animate-spin" />
        <p className="text-sm font-medium text-muted-foreground">Loading GreenBasket...</p>
      </div>
    </div>
  );
}
