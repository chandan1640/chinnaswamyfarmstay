/**
 * The two houses, as data.
 *
 * They are listed separately on Airbnb, and the temptation is to present them
 * here as two wings of one property. WE DO NOT KNOW THAT. That they sit on the
 * same land, that one is higher with a better view, that one takes dogs, that
 * one is step free: all of it came from a single verbal description and none of
 * it is confirmed. So this module carries the two houses as peers, every
 * unconfirmed attribute is a `placeholder` rather than a sentence, and `/stay`
 * reads correctly whether they turn out to share a gate or a district.
 *
 * The asymmetry between the two records is real and should not be smoothed over
 * by writing filler for the second one. Chinnaswamy Farm Stay has a live listing
 * that was read and corroborated twice. Prakruthi Nilaya's listing could not be
 * found at all. A page that presents them as equally described would be lying
 * about the state of our knowledge, and the visible gap is the thing most likely
 * to get the gap filled.
 *
 * WHY THE FACT LISTS INCLUDE THE UNKNOWNS. It would be tidier to omit the lines
 * nobody has confirmed. But "step free access: to be confirmed" is information a
 * guest with a wheelchair can act on (they will ask), whereas silence reads as
 * "no". Renderers should mark placeholders visibly and never quietly drop them.
 */

import { placeholder, verified } from '@/content/facts';
import { LISTING_B_SOURCE, LISTING_SOURCE } from '@/content/site';
import type { HouseContent, HouseId } from '@/content/types';

/** Display order on `/stay`, and in the JSON-LD graph. */
export const HOUSE_ORDER: HouseId[] = ['chinnaswamy', 'prakruthi-nilaya'];

/**
 * Where a house lives on the site.
 *
 * Both houses are sections of `/stay` rather than routes of their own: there is
 * one confirmed sentence of copy about the second house, which is not a page.
 * Kept as a function so that promoting either to `/stay/[house]` later is one
 * edit here rather than a search for hardcoded fragments.
 */
export const houseHref = (id: HouseId): string => `/stay#${id}`;

export const HOUSES: Record<HouseId, HouseContent> = {
  chinnaswamy: {
    id: 'chinnaswamy',
    name: verified('Chinnaswamy Farm Stay', LISTING_SOURCE),
    shortName: 'Chinnaswamy',
    epithet: verified(
      'One bedroom, inside the walls of a fifty year old stone water tank.',
      LISTING_SOURCE,
    ),
    headline: verified('The house in the tank', LISTING_SOURCE),
    body: [
      verified(
        'The tank held water for fifty years before it held anybody. The stone walls are the ones that were always here; what is new is the Mangalore tile roof over them and the single bedroom underneath. From outside it still reads as what it was.',
        LISTING_SOURCE,
      ),
      verified(
        'It is small, and the listing says so first: one bedroom, one bathroom, a kitchen, a private entrance, air conditioning for the months that need it, and a fireplace for the ones that do not. There is a pond on the land, made rather than found, and the birds treat it as theirs.',
        LISTING_SOURCE,
      ),
      verified(
        'Guests have rated it about 4.89 across roughly 47 stays. The pool is where most of them end the afternoon.',
        LISTING_SOURCE,
      ),
    ],
    facts: [
      { label: 'Size', value: verified('One bedroom, one bathroom', LISTING_SOURCE) },
      {
        label: 'Sleeps',
        value: verified('Up to 4 guests: a king bed, a sofa bed and two floor mattresses', LISTING_SOURCE),
      },
      { label: 'Host', value: verified('Srinath', LISTING_SOURCE) },
      { label: 'Entrance', value: verified('Private entrance', LISTING_SOURCE) },
      { label: 'Kitchen', value: verified('Yes, in the house', LISTING_SOURCE) },
      { label: 'Workspace', value: verified('Dedicated workspace', LISTING_SOURCE) },
      {
        label: 'Parking',
        value: verified('Free parking; the listing marks accessible parking', LISTING_SOURCE),
      },
      { label: 'Cooling', value: verified('Air conditioned', LISTING_SOURCE) },
      { label: 'Fireplace', value: verified('Yes', LISTING_SOURCE) },
      { label: 'Pool', value: verified('Infinity pool', LISTING_SOURCE) },
      { label: 'Water', value: verified('A man-made pond on the land', LISTING_SOURCE) },
      { label: 'Airport', value: verified('About 54km from Kempegowda International Airport', LISTING_SOURCE) },
      { label: 'Nearest landmark', value: verified('About 2km from Azim Premji University, Sarjapura', LISTING_SOURCE) },
      { label: 'Guest rating', value: verified('About 4.89 from about 47 reviews', LISTING_SOURCE) },
      {
        label: 'Step-free access',
        value: verified(
          'Step free: no steps from the parking to the door, and none inside the house',
          'Owner-confirmed 2026-07-22.',
        ),
      },
      {
        label: 'Dogs',
        value: placeholder(
          'To be confirmed',
          'Confirm whether dogs are allowed, and whether any part of the garden is fenced well enough for one to be off the leash.',
        ),
      },
      {
        label: 'Hot water',
        value: placeholder('To be confirmed', 'Confirm whether there is hot water, and whether it is solar, geyser or heated on request.'),
      },
      {
        label: 'Meals',
        // The kitchen is confirmed; whether anyone cooks for you is not.
        value: placeholder(
          'Self-catering kitchen in the house; whether meals can be arranged is to be confirmed',
          'The listing confirms a kitchen and says nothing about meals. Confirm whether a cook or arranged meals are available on request.',
        ),
      },
      { label: 'Wi-Fi', value: verified('Yes', LISTING_SOURCE) },
    ],
    /** The four confirmed-feature viewpoints. See `content/panoramas`. */
    panoramaNodeIds: ['pond', 'tank-outside', 'tank-inside', 'pool'],
    startNodeId: 'tank-outside',
    airbnb: 'chinnaswamy',
  },

  'prakruthi-nilaya': {
    id: 'prakruthi-nilaya',
    /**
     * The name is ours, and deliberately so.
     *
     * The live listing is currently published as "Farm House Bangalore", and the
     * owner reports the title changes. So the site cannot read the house's name
     * off Airbnb: it would rename itself without warning. "Prakruthi Nilaya" is
     * the name the owner uses for it, and it stays a placeholder only because
     * nobody has confirmed the spelling against anything written down.
     */
    name: placeholder(
      'Prakruthi Nilaya',
      'Confirm the exact spelling of this house. Note that the Airbnb title is currently "Farm House Bangalore" and reportedly changes, so the site does not use it.',
    ),
    shortName: 'Prakruthi Nilaya',
    epithet: placeholder(
      'A second house, still to be described',
      'One line describing this house in the way you would say it to a friend.',
    ),
    headline: placeholder('The second house', 'A short heading for this house, once we know what it is.'),
    body: [
      placeholder(
        'We have not been told enough about this house to write about it. It is listed separately, and we could not find the listing to read.',
        'Send the listing link, then describe the house: how many rooms, what is in them, and what you see from the door.',
      ),
      placeholder(
        'It is also in Sarjapura, which is consistent with the two houses sharing a plot but does not prove it. Whether it sits higher, and whether the view is better, are things we were told once and could not check. None of it is claimed here.',
        'Confirm the relationship between the two houses: same land or not, how far apart, and whether guests in one can walk to the other.',
      ),
    ],
    facts: [
      {
        label: 'Listing',
        value: verified(
          'Listed on Airbnb as "Farm House Bangalore" (the title changes)',
          LISTING_B_SOURCE,
        ),
      },
      {
        label: 'Location',
        // Sarjapura for both houses is consistent with one property but does not
        // establish it: a locality is not a plot.
        value: verified('Sarjapura, Bengaluru, Karnataka', LISTING_B_SOURCE),
      },
      { label: 'Size', value: placeholder('To be confirmed', 'How many bedrooms and bathrooms?') },
      { label: 'Cooling', value: verified('Air conditioned', LISTING_B_SOURCE) },
      { label: 'Outdoor', value: verified('Balcony and a terrace', LISTING_B_SOURCE) },
      { label: 'Parking', value: verified('Free private parking', LISTING_B_SOURCE) },
      { label: 'View', value: placeholder('To be confirmed', 'Describe what you actually see from the house.') },
      {
        label: 'Step-free access',
        value: placeholder('To be confirmed', 'Confirm the access, step by step, as for the other house.'),
      },
      { label: 'Dogs', value: placeholder('To be confirmed', 'Confirm the pet policy for this house specifically.') },
      { label: 'Meals', value: placeholder('To be confirmed', 'Confirm whether meals are provided here.') },
    ],
    /**
     * Both of these viewpoints are marked `provisional` in `content/panoramas`:
     * they are placeholders for photographs of a house nobody on this project
     * has seen.
     */
    panoramaNodeIds: ['prakruthi-approach', 'prakruthi-view'],
    startNodeId: 'prakruthi-approach',
    airbnb: 'prakruthi-nilaya',
  },
};
