import { menuSections } from '../data/menu';
import { Link } from '../router';
import { ArrowUpRightIcon } from './Icons';

const previewItems = [
  { name: 'Classic Bengali Fish Fry', section: 'Crispy Cravings', price: '₹90' },
  { name: 'Creamy Mushroom with Garlic Toast', section: 'Signature Snacks', price: '₹160' },
  { name: 'Chicken Pan-Fried Momo (5 Pcs)', section: 'Momo', price: '₹100' },
  { name: 'Chicken Red Sauce Pasta', section: 'Pasta', price: '₹150' },
];

const itemCount = menuSections.reduce((total, section) => total + section.items.length, 0);

export default function MenuPreview() {
  return (
    <section id="menu-preview" className="menu-preview" aria-labelledby="menu-preview-title">
      <div className="container menu-preview__inner">
        <div className="menu-preview__intro" data-reveal>
          <p className="eyebrow eyebrow--light">
            <span className="eyebrow__line" aria-hidden="true" />
            From the kitchen
          </p>
          <h2 id="menu-preview-title" className="section-title section-title--light">
            A taste of <em>the menu.</em>
          </h2>
          <p className="section-lede">
            The AC room menu has been freshly updated — crispy cravings,
            burgers, pasta, momos, soups, and a long list of teas and shakes.
            The full list lives on its own page.
          </p>

          <div className="menu-preview__actions">
            <Link className="button button--primary" href="/menu">
              See the full menu
              <ArrowUpRightIcon size={16} />
            </Link>
            <span className="menu-preview__hint">
              {menuSections.length} sections · {itemCount} items
            </span>
          </div>
        </div>

        <div className="menu-preview__card" data-reveal>
          <p className="menu-preview__label">Popular picks</p>
          <ul className="menu-preview__list">
            {previewItems.map((item) => (
              <li className="menu-preview__item" key={item.name}>
                <span className="menu-preview__item-name">
                  {item.name}
                  <small>{item.section}</small>
                </span>
                <span className="menu-preview__dots" aria-hidden="true" />
                <span className="menu-preview__price">{item.price}</span>
              </li>
            ))}
          </ul>
          <Link className="text-link menu-preview__link" href="/menu">
            Browse every section and price
            <ArrowUpRightIcon size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
