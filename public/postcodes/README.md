# On-demand postcode lookup

The v1 files contain the first name/state match for each six-digit pincode from indian-pincodes 1.1.0 (MIT; attribution in LICENSE). This preserves the previous getPincodeDetails behavior, including its postal-locality name rather than substituting a district.

Files are split by the first two digits, fetched only after six digits are entered, and cached in memory for the page lifetime. The directory stays outside the JavaScript module graph. No external service, API key or backend change is required. Failed requests can be retried; users can always enter city/state manually. Missing prefixes also fall back to manual entry.

To regenerate, obtain the original package's data/pincodes.json and run:

    node scripts/build-postcodes.mjs /path/to/pincodes.json

For future data revisions, generate into a new versioned directory and update the client URL to avoid stale cached data. This snapshot is not a live postal directory.
