import { describe, expect, it } from 'vitest';

import { maskedListingName, scrubContactDetails } from '@/lib/listing-privacy';

describe('scrubContactDetails', () => {
  it('removes an Indian mobile number from provider prose', () => {
    expect(scrubContactDetails('Call 9689894964 for availability.')).toBe(
      'Call [contact details hidden until enquiry] for availability.',
    );
  });

  it('removes a number written with a country code and spacing', () => {
    expect(scrubContactDetails('Reach us on +91 96898 94964.')).toBe(
      'Reach us on [contact details hidden until enquiry].',
    );
  });

  it('removes an email address', () => {
    expect(scrubContactDetails('Email hello@example.com for the price list.')).toBe(
      'Email [contact details hidden until enquiry] for the price list.',
    );
  });

  it('leaves prose without contact details alone', () => {
    expect(scrubContactDetails('A hall for 400 guests with valet parking.')).toBe(
      'A hall for 400 guests with valet parking.',
    );
  });

  it('passes null through', () => {
    expect(scrubContactDetails(null)).toBeNull();
  });
});

describe('maskedListingName', () => {
  it('uses the category stand-in and the location', () => {
    expect(
      maskedListingName({
        category: { name: 'Banquet Halls', slug: 'banquet-halls' },
        location: { name: 'Baner' },
      }),
    ).toBe('Banquet hall in Baner');
  });

  it('falls back to a generic identity without a category', () => {
    expect(maskedListingName({ location: { name: 'Pune' } })).toBe('Event vendor in Pune');
  });
});
