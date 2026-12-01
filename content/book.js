/* Authored learning content. Plain JavaScript data allows index.html to work from file:// without a server. */
window.FREIGHT_BOOK = {
  version: "0.2.0",
  title: "Freight Forwarding",
  subtitle: "A living manual, built one road-freight case at a time.",
  scope: "Domestic road freight · Generalized · Independent forwarder",
  character: {
    name: "The Forwarder",
    startingRole: "Observer",
    description: "A fictional self-employed freight forwarder. No truck, driver, warehouse or previous forwarding experience. He arranges third-party road transport.",
    note: "The case records what the fictional forwarder actually says or does. Your study log records your own assessment."
  },
  groups: [
    { id: "G01", title: "The people and the request", description: "Who is involved, and what needs to move?" },
    { id: "G02", title: "The transport solution", description: "Find a suitable party to carry the goods." },
    { id: "G03", title: "The commercial decision", description: "Understand the offer and its economics." },
    { id: "G04", title: "Execution and completion", description: "Arrange, monitor and close the movement." }
  ],
  knowledge: [
    {
      id: "K01", group: "G01", title: "What a freight forwarder does",
      summary: "A forwarder coordinates transport for a customer, often using an independent carrier instead of owning a vehicle.",
      principles: [
        "The customer needs a transport outcome; the haulier performs the physical carriage; the forwarder coordinates the arrangement.",
        "The forwarder's exact contractual role must be established. Acting as an agent and contracting as principal can lead to different obligations.",
        "Having no truck does not mean having no commercial or legal responsibilities."
      ],
      example: "In our fictional case, the forwarder receives the enquiry and arranges a haulier to drive the pallet to Place B.",
      question: "Can you describe the customer, forwarder and haulier as three distinct parties, without confusing their responsibilities?",
      related: ["K12", "K03", "K08"],
      maturity: "introductory"
    },
    {
      id: "K12", group: "G01", title: "Understanding a freight enquiry",
      summary: "An enquiry tells you what someone wants. Before you can find out whether it can be done, you need to understand what they mean.",
      principles: [
        "Requested ≠ Possible ≠ Committed.",
        "Requested is the outcome the customer asks for. The words “next working day” give a day but leave open which event should happen then.",
        "Possible means there is a way to meet the clarified request. At the point of enquiry, feasibility is still unknown.",
        "Committed means someone has agreed to do something specific. Asking a clarifying question makes no promise."
      ],
      example: "If the customer means collection at Place A, delivery might happen later. If they mean delivery at Place B, the pallet must already have been collected. The same words can describe two different jobs.",
      question: "What would you ask the customer first? What could you write down after asking, while you wait for their answer?",
      related: ["K01"],
      maturity: "introductory"
    },
    {
      id: "K02", group: "G01", title: "Describe the cargo",
      summary: "Before arranging movement, establish what the goods are and what handling they need.",
      principles: [
        "A count of pallets alone is not a sufficient cargo description.",
        "Ask about goods, number of units, dimensions, weight, packaging, stackability and any special restrictions.",
        "A vague cargo description can invalidate an otherwise reasonable transport plan."
      ],
      example: "One ordinary, properly secured pallet; approximately 200 kg. Dimensions, goods and handling conditions still need confirmation.",
      question: "What would you ask before describing this as a normal pallet load?",
      related: ["K03", "K04"],
      maturity: "introductory"
    },
    {
      id: "K03", group: "G01", title: "Capture pickup and delivery requirements",
      summary: "A transport instruction needs locations, contacts, times and access conditions, not just two town names.",
      principles: [
        "Capture full collection and delivery addresses, contacts, access instructions and time constraints.",
        "Identify loading/unloading arrangements and any equipment the sender or receiver expects.",
        "Record unknowns explicitly instead of assuming they are standard."
      ],
      example: "Place A to Place B, next working day. Exact addresses, receiving hours and unloading equipment are still unknown.",
      question: "Can you write a minimum enquiry checklist without making up missing facts?",
      related: ["K02", "K05"],
      maturity: "introductory"
    },
    {
      id: "K04", group: "G02", title: "Recognise carrier suitability",
      summary: "A haulier must have the capacity and appropriate equipment to perform the actual job.",
      principles: [
        "Vehicle type, usable space, payload, load restraint and handling equipment affect suitability.",
        "Check whether the carrier can meet the collection and delivery windows.",
        "Suitability is separate from availability and price."
      ],
      example: "A carrier offering a low rate is not useful if the receiving site requires a tail-lift and the vehicle lacks one.",
      question: "Which missing information would stop you confidently confirming a carrier?",
      related: ["K02", "K03", "K05"],
      maturity: "introductory"
    },
    {
      id: "K05", group: "G02", title: "Request and compare carrier offers",
      summary: "Obtain a specific offer for the actual shipment and understand what it includes.",
      principles: [
        "Provide the carrier with the same clear shipment requirements you obtained from the customer.",
        "Confirm availability, price, timings, included services and conditions.",
        "A quotation is not the same thing as a confirmed transport booking."
      ],
      example: "For learning purposes, one suitable haulier quotes 100 units before any additional costs or tax considerations.",
      question: "What details must you confirm before considering the 100 units offer usable?",
      related: ["K03", "K04", "K06"],
      maturity: "introductory"
    },
    {
      id: "K06", group: "G03", title: "Understand a freight quotation",
      summary: "The customer needs an offer with a clearly stated service scope and conditions.",
      principles: [
        "A customer-facing price should correspond to a defined shipment, time window and set of included services.",
        "Unknown or conditional charges must not be silently treated as fixed.",
        "Price acceptance and service commitments should be recorded."
      ],
      example: "The forwarder offers 130 units for the defined movement, subject to the agreed scope and conditions.",
      question: "What could cause the price or service promise to change after the customer accepts?",
      related: ["K05", "K07", "K08"],
      maturity: "introductory"
    },
    {
      id: "K07", group: "G03", title: "Distinguish margin from profit",
      summary: "The difference between customer revenue and direct carrier cost is not the owner's take-home pay.",
      principles: [
        "Illustrative customer price: 130 units. Illustrative carrier cost: 100 units. Difference: 30 units.",
        "That 30 units is gross contribution before overheads, payment risk, unforeseen costs and tax; treatment depends on the accounting model.",
        "Margin percentage and markup percentage are different calculations."
      ],
      example: "On the simplified numbers, (130 units − 100 units) / 130 units ≈ 23.1% gross margin. The markup on carrier cost is 30%.",
      question: "Why does a 30 units positive spread not necessarily mean 30 units net profit?",
      related: ["K05", "K06", "K11"],
      maturity: "introductory"
    },
    {
      id: "K08", group: "G04", title: "Confirm the booking and responsibilities",
      summary: "Once the offer is accepted, the requirements must become an unambiguous transport instruction.",
      principles: [
        "Verify the customer has accepted the quotation and the carrier has accepted the booking.",
        "Record who is responsible for loading, unloading, access, contact and updates.",
        "Contractual terms, liability and insurance need separate, deeper study before carrying on real business."
      ],
      example: "Our character confirms the agreed pickup, delivery, consignment details, carrier and contacts.",
      question: "What is the difference between receiving a carrier quote and having a committed booking?",
      related: ["K01", "K06", "K09"],
      maturity: "introductory"
    },
    {
      id: "K09", group: "G04", title: "Follow the shipment",
      summary: "A forwarder needs a reliable way to know what is happening and communicate changes.",
      principles: [
        "At minimum, distinguish planned, collected, in transit, delivered and exception states.",
        "Do not tell a customer something has happened merely because it was scheduled.",
        "Delays, damage and access problems require documented communication and decisions."
      ],
      example: "The carrier reports collection, then confirms delivery. The forwarder records both events.",
      question: "How would you distinguish 'expected delivery at 14:00' from 'confirmed delivered at 14:00'?",
      related: ["K08", "K10"],
      maturity: "introductory"
    },
    {
      id: "K10", group: "G04", title: "Confirm delivery",
      summary: "Closing a shipment means knowing what was delivered, where and with what evidence.",
      principles: [
        "Capture a delivery confirmation and, where available, a proof-of-delivery record.",
        "Differences, shortages, damage or refusal to receive goods cannot be quietly labelled successful delivery.",
        "The correct documents and responsibilities can vary by carriage arrangement."
      ],
      example: "The Place B receiving warehouse accepts the pallet and the carrier supplies a delivery record.",
      question: "What would you do differently if the warehouse refused the pallet?",
      related: ["K09", "K11"],
      maturity: "introductory"
    },
    {
      id: "K11", group: "G04", title: "Close the commercial transaction",
      summary: "The carrier must be paid and the customer invoiced under the agreed terms.",
      principles: [
        "Revenue recorded on an invoice is not the same as cash received.",
        "Customer payment dates and carrier payment dates may differ; cash flow matters even on profitable shipments.",
        "Maintain a traceable record linking the booking, delivered service, supplier cost and customer invoice."
      ],
      example: "The forwarder invoices 130 units and receives a 100 units carrier invoice; actual payment dates have yet to occur.",
      question: "What happens if the haulier must be paid before the customer pays?",
      related: ["K07", "K10"],
      maturity: "introductory"
    }
  ],
  cases: [
    {
      id: "C001", number: "001", title: "The first pallet",
      route: "Place A → Place B", mode: "Domestic road freight",
      description: "A customer calls an independent forwarder for the first time.",
      stages: [
        {
          id: "S01", title: "Receive the enquiry",
          scene: "Can you move one ordinary pallet from Place A to Place B on the next working day?",
          decision: {
            id: "D01", title: "Interpret the enquiry",
            prompt: "What does “next working day” refer to? Before giving the customer an answer, the forwarder needs to know which end of the journey has the deadline.",
            reply: "When you say ‘next working day’, do you mean collection at Place A or delivery at Place B?",
            outcome: "The customer has asked for a move. Whether it is possible is still open, and the forwarder has made no commitment.",
            capability: "Clarifies whether the requested day applies to collection or delivery before making a promise."
          },
          requires: ["K12", "K01"]
        },
        {
          id: "S02", title: "Identify a suitable haulier",
          scene: "The requested movement is now described well enough to approach carriers.",
          assumption: "For this stage, assume the pallet weighs about 200 kg and needs ordinary handling. The carrier offer below uses invented units.",
          task: "Decide what makes a carrier suitable and obtain an offer that actually matches the job.",
          example: "Provide clear shipment details to a suitable haulier. Receive a hypothetical 100 units offer with timing and conditions specified.",
          requires: ["K04", "K05"]
        },
        {
          id: "S03", title: "Quote the customer",
          scene: "The haulier can do the work for a hypothetical 100 units. The forwarder must decide what to charge.",
          task: "Define the customer-facing offer, understand direct cost versus margin, and avoid treating the spread as net profit.",
          example: "Offer 130 units for the stated scope. The 30 units difference is illustrative gross contribution, not take-home profit.",
          requires: ["K06", "K07"]
        },
        {
          id: "S04", title: "Confirm and follow the movement",
          scene: "The customer accepts the quote. The forwarder needs the carrier to perform the agreed job.",
          task: "Confirm a real booking, transmit correct instructions, and distinguish expected milestones from confirmed events.",
          example: "Record the accepted quote, carrier booking, collection confirmation and delivery updates.",
          requires: ["K08", "K09"]
        },
        {
          id: "S05", title: "Confirm delivery and settle",
          scene: "The carrier says the pallet reached the Place B warehouse.",
          task: "Obtain delivery evidence, notice any exception, and understand the invoices and payment timing.",
          example: "Record delivery confirmation, invoice the customer and account for the supplier invoice.",
          requires: ["K10", "K11"]
        }
      ]
    }
  ]
};
