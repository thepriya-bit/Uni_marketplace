import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'UniMarket — Campus Marketplace',
  description: 'Buy and sell within your university. Handmade, thrifted, food, and more — all from fellow students.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
