import "./globals.css";
import LogoutButton from "./components/LogoutButton"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="pt-14">
        <LogoutButton />
        {children}
      </body>
    </html>
  );
}
