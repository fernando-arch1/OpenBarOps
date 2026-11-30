# OpenBarOps

Open-source inventory and beverage cost management for bars and restaurants.

**Status:** early MVP. The app runs in the browser and stores data locally using `localStorage`; it is not a cloud-synced or multi-user system.

## Features
- Beverage inventory, stock quantities and reorder thresholds
- Supplier directory
- Cocktail recipe builder and ingredient costing
- Pour-cost and gross-margin calculations
- CSV exports and local backup
- Responsive interface with demo data

## Run
No dependencies required. Clone the repository and open `index.html` in a modern browser. Alternatively run `python -m http.server 8000` and visit http://localhost:8000.

## Data notice
Data stays in the current browser profile. Clearing browser storage can delete records. Export backups regularly. Do not store passwords, payment data, or sensitive customer information.

## Roadmap
- [ ] Backend database and synchronization
- [ ] Authentication and team workspaces
- [ ] Stock movement history and purchase orders
- [ ] Unit conversions and configurable currencies
- [ ] Automated tests and CI
- [ ] English, Portuguese and Spanish localization

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under MIT.