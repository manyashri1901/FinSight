export default function Footer() {
  return (
    <footer className="border-t bg-white px-6 py-5 text-center text-sm text-gray-500">
      © {new Date().getFullYear()} FinSight. All rights reserved.
    </footer>
  );
}