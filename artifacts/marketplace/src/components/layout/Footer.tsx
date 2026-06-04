import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-white border-t py-12 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-bold mb-4 text-gray-900">Download our app</h3>
          <p className="text-sm text-gray-600 mb-4">
            Get the best experience on your phone
          </p>
        </div>
        <div>
          <h3 className="font-bold mb-4 text-gray-900">Learn More</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-primary">How to sell fast</Link></li>
            <li><Link href="/" className="hover:text-primary">Buy Now on ikman</Link></li>
            <li><Link href="/" className="hover:text-primary">Membership</Link></li>
            <li><Link href="/" className="hover:text-primary">Banner Advertising</Link></li>
            <li><Link href="/" className="hover:text-primary">Promote your ad</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold mb-4 text-gray-900">Help & Support</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-primary">FAQ</Link></li>
            <li><Link href="/" className="hover:text-primary">Stay safe</Link></li>
            <li><Link href="/" className="hover:text-primary">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold mb-4 text-gray-900">About ikman</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-primary">About Us</Link></li>
            <li><Link href="/" className="hover:text-primary">Careers</Link></li>
            <li><Link href="/" className="hover:text-primary">Terms and Conditions</Link></li>
            <li><Link href="/" className="hover:text-primary">Privacy policy</Link></li>
            <li><Link href="/" className="hover:text-primary">Sitemap</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-8 pt-8 border-t text-sm text-gray-500 text-center md:text-left flex flex-col md:flex-row justify-between items-center">
        <p>Copyright © {new Date().getFullYear()} ikman.lk</p>
        <div className="mt-4 md:mt-0 font-bold text-lg text-primary">ikman</div>
      </div>
    </footer>
  );
}
