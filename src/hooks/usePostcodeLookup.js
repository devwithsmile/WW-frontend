import { useEffect, useRef, useState } from 'react';
import { lookupPostcode } from '../utils/postcodes.mjs';

export default function usePostcodeLookup(getValues, setValue) {
  const revision = useRef(0);
  const [postcodeError, setPostcodeError] = useState('');
  useEffect(() => () => { revision.current += 1; }, []);

  const handlePincodeChange = async () => {
    const current = ++revision.current;
    const pin = String(getValues('pincode'));
    setPostcodeError('');
    if (!/^[1-9]\d{5}$/.test(pin)) return;
    // Do not overwrite manual edits made while the lookup is in flight.
    const city = getValues('city');
    const state = getValues('state');
    try {
      const address = await lookupPostcode(pin);
      if (current !== revision.current || String(getValues('pincode')) !== pin) return;
      if (!address) {
        setPostcodeError('Pincode not found. Please enter city and state manually.');
        return;
      }
      if (getValues('city') === city && getValues('state') === state) {
        setValue('city', address.name, { shouldValidate: true });
        setValue('state', address.state, { shouldValidate: true });
      }
    } catch {
      if (current === revision.current) {
        setPostcodeError('Could not look up pincode. Please enter city and state manually.');
      }
    }
  };
  return { handlePincodeChange, postcodeError };
}
