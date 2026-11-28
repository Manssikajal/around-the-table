import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E6DFD1] bg-[#FFFDF8] text-[#292923]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="mt-3 font-serif text-lg italic text-[#45583F]">
              Good food brings the world together.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#57564E]">
              An international recipe magazine documenting everyday home cooking, pantry staples,
              and thoughtful modern adaptations across every continent.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                Explore
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link to="/recipes" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    All Recipes
                  </Link>
                </li>
                <li>
                  <Link to="/cuisines" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Cuisines
                  </Link>
                </li>
                <li>
                  <Link to="/countries" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Countries
                  </Link>
                </li>
                <li>
                  <Link to="/vegetarian" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Vegetarian & Vegan
                  </Link>
                </li>
                <li>
                  <Link to="/desserts" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Desserts & Baking
                  </Link>
                </li>
                <li>
                  <Link to="/saved" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Saved Favourites
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                Publication
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/editorial-policy" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Editorial Policy
                  </Link>
                </li>
                <li>
                  <Link to="/recipe-submission-policy" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Recipe Submission Policy
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-[#45583F] font-medium hover:text-[#B66F50] transition-colors">
                    Editorial Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                Policies & Legal
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link to="/privacy-policy" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Disclaimer
                  </Link>
                </li>
                <li>
                  <Link to="/cookie-policy" className="text-[#292923] hover:text-[#B66F50] transition-colors">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E6DFD1] pt-6 text-xs text-[#626158] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Around the Table. All rights reserved.</p>
          <p>
            Culinary units and nutrition figures are provided as kitchen guidance; always verify dietary allergens.
          </p>
        </div>
      </div>
    </footer>
  );
};
