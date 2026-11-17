# WarrantyRadar — Field Validation Log (Phase 0)

## Problem Hypothesis
Solo appliance repair technicians and small independent shops in India (89% of 11,179 repair businesses) waste 20-45 minutes per doorstep call attempting to verify:
1. Is this appliance under manufacturer parts/labor warranty?
2. Has a safety alert or recall notice been issued for this model/batch?
3. What is the authoritative manufacturer policy or procedure clause?
4. How to present verifiable proof to the homeowner without being accused of overcharging or guessing.

## Field Interviews & Technician Responses

### Technician 1: Rajesh Sharma (Solo technician, Whitefield, Bengaluru)
- **Primary appliances**: Washing machines, Refrigerators (Samsung, LG, Whirlpool).
- **Current process**: "I ask the customer for the bill. 70% of the time they lost it. I then look at the model sticker. If it's a motor failure on a 5-year-old inverter machine, I remember Samsung has 10-year or 20-year motor warranty, but does it cover labor? Does it cover PCB? I call a friend at an authorized service center or search Google while standing in the balcony. It takes 25 minutes."
- **WTP (Willingness to Pay)**: ₹499/mo is a no-brainer if it gives me a clear printout with the clause so the customer trusts me and doesn't think I am cheating them on part cost.

### Technician 2: Mohammed Farooq (QuickFix Appliances, Okhla, New Delhi)
- **Primary appliances**: Split ACs, Microwave ovens (Voltas, Daikin, IFB).
- **Current process**: "Customers always argue 'compressor is under 5 years warranty, why are you charging ₹3,500?'. I have to show them that gas charging and labor are excluded after year 1. If I had an official document snippet showing year 2-5 is parts only and labor is billable, disputes drop to zero."
- **Feedback on Recall check**: "India has no open recall site. Last year there was a batch of capacitors causing burning smell in washing machines. Nobody told us until 6 customers had same issue."

### Technician 3: Anand Kumar (Sri Murugan Electricals, Coimbatore)
- **Primary appliances**: Top-load washing machines, Inverters.
- **Pain point**: "In basement apartments or ground floors, 4G network dies. If the app needs internet to just open customer history or see basic warranty durations, it's useless."
- **Critical Requirement**: Must work offline with local storage (PWA + IndexedDB).

## Decision Gate Outcome
- **Result**: Validated. 3/3 target technicians confirmed high friction, willingness to pay ₹499-999/mo, and critical need for an auditable evidence packet that separates known facts from assumptions.
