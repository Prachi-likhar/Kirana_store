# Assumptions (self-review) - backend
List every assumption you made, why, and how to change it.

1. **Multi-Vertical Architecture**:
   - **Assumption**: While the project began with a Kirana (grocery) specification, the underlying data model, accounting rules (double-entry ledgers, paise precision), inventory management, and voice assistant pipeline are inherently universal across all SME businesses in India.
   - **Why**: Business owners in retail, pharmacy, apparel, electronics, wholesale, and services all require inventory tracking, customer credit (Udhar/Khata), supplier payables, expense tracking, employee attendance/payroll, and voice-assisted quick data entry.
   - **How to customize per industry**: Handled via `business_type` on `shops` and `settings jsonb`. For example:
     - `kirana`: units in kg, gm, litre, packets; loose weight items; fast voice POS.
     - `pharmacy`: batch number, expiry date tracking, drug license, strip/tablets units.
     - `apparel`: size/color attributes, barcode scanning, piece/pair units.
     - `wholesale`: bulk packs, tiered pricing, credit terms.
