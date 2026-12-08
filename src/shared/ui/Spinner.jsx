export default function Spinner() {
  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary/20 border-t-primary" />
    </div>
  );
}
