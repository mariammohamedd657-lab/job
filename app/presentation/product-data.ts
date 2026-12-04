export type ProductStep=[string,string,string,string,string];
export const workflows:Record<string,ProductStep[]>={
  "inbound": [
    [
      "answer",
      "answers-incoming-calls",
      "Connect and answer incoming calls",
      "We connect the agent to your business's telephone system. When a customer calls, the system directs that call to the agent, which answers and asks the customer what they need.",
      "Your business can answer more incoming calls without waiting for an employee to become available."
    ],
    [
      "hours",
      "handles-calls-outside-working-hours",
      "Handle calls outside working hours",
      "We configure your opening hours and the rules the agent should follow when your employees aren't working. The agent can continue answering calls and performing the tasks you've approved for those hours.",
      "Customers can receive assistance outside working hours without requiring your employees to work additional shifts."
    ],
    [
      "questions",
      "answers-questions",
      "Answer customer questions",
      "We give the agent your approved information about your services, prices, opening hours and policies. When a customer asks a question, the agent uses that information to answer it.",
      "Employees spend less time answering routine questions, and customers can receive answers sooner."
    ],
    [
      "qualify",
      "collects-lead-information qualifies-leads",
      "Collect information and qualify callers",
      "We configure the questions your sales team asks and the requirements a customer needs to meet. The agent asks those questions, collects the answers and checks whether the customer meets those requirements.",
      "Your sales team receives more information about suitable customers before speaking to them."
    ],
    [
      "book",
      "checks-appointment-availability books-appointments",
      "Check availability and book appointments",
      "We connect the agent to your calendar and configure your booking rules. When a suitable customer wants an appointment, the agent checks the available times, discusses them with the customer and completes the booking.",
      "More interested callers can book appointments during the initial conversation."
    ],
    [
      "transfer",
      "routes-calls-to-staff flags-requests-requiring-staff",
      "Transfer calls and flag requests",
      "We configure which types of calls need an employee, which employees should receive them and what the agent should do if that person is unavailable. The agent follows those rules during the call.",
      "Customers can reach the appropriate staff, while employees spend less time directing routine calls."
    ],
    [
      "objections",
      "handles-objections",
      "Handle common objections",
      "We give the agent your approved answers to common customer concerns. When a customer raises one of those concerns, the agent can respond using that information or refer the conversation to an employee.",
      "Customers receive consistent information about routine concerns before your sales team needs to become involved."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure the languages your customers require and test the agent's ability to communicate in those languages before launch.",
      "Your business can assist more callers who don't speak the same language as your available employees."
    ],
    [
      "crm",
      "updates-the-crm",
      "Record the conversation in your CRM",
      "We connect the agent to your CRM and specify which information needs to be saved. After the conversation, the system records the customer's information, the call outcome and the next step.",
      "Your employees can access the information they need without having to manually recreate the conversation."
    ]
  ],
  "speed": [
    [
      "contact",
      "calls-new-leads",
      "Detect and call new leads",
      "We connect the agent to the forms and advertising campaigns that generate your leads. When a new eligible lead enters the system, that event triggers a call. Our advertised speed-to-lead process calls new leads within 60 seconds, subject to the agreed configuration.",
      "Your business can attempt to reach new leads sooner instead of waiting for an employee to notice the enquiry."
    ],
    [
      "intent",
      "identifies-buying-intentions",
      "Identify buying intentions",
      "The agent introduces your business and asks the lead what they're looking for, whether they're interested in your services and when they want to move forward.",
      "Your sales team receives information about which leads are interested and what those leads need."
    ],
    [
      "questions",
      "answers-questions",
      "Answer questions about your offer",
      "We provide the agent with your approved service information, prices and policies so it can answer the lead's questions during the conversation.",
      "Leads can receive information sooner without waiting for a sales representative to become available."
    ],
    [
      "qualify",
      "collects-lead-information qualifies-leads",
      "Collect qualification information",
      "We configure the agent to ask the questions your sales team uses to determine whether a lead qualifies. It records the answers in the relevant fields and checks them against your requirements.",
      "Your sales representatives can spend more time speaking to suitable leads."
    ],
    [
      "follow",
      "follows-up-with-leads",
      "Follow up with leads",
      "We agree with you on what should happen when a lead doesn't answer, requests a callback or needs more time. We build the follow-up process around those outcomes.",
      "Eligible leads can receive further contact attempts without employees having to remember each one."
    ],
    [
      "objections",
      "handles-objections",
      "Address routine concerns",
      "We configure approved answers to the concerns your leads commonly raise. The agent can provide the relevant information or involve an employee when necessary.",
      "Routine questions and concerns can be addressed before a lead speaks to your sales team."
    ],
    [
      "book",
      "checks-appointment-availability books-appointments",
      "Arrange appointments",
      "When a suitable lead wants to move forward, the agent checks your connected calendar and discusses available times with them. It then books the appointment according to your rules.",
      "Your sales team can receive more booked appointments with interested leads."
    ],
    [
      "transfer",
      "routes-calls-to-staff flags-requests-requiring-staff",
      "Involve employees when necessary",
      "We configure the circumstances in which a lead should speak directly to an employee or receive a callback. The system follows that process.",
      "Your employees can become involved at the appropriate stage of the conversation."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Speak to leads in supported languages",
      "We configure and test the supported languages your leads require.",
      "Your business can communicate with more of the leads it generates."
    ],
    [
      "crm",
      "updates-the-crm",
      "Update the CRM",
      "The system saves the lead's answers, call outcome and next step in the connected CRM.",
      "Your employees can see what happened without needing to contact the lead again simply to collect the same information."
    ]
  ],
  "revival": [
    [
      "old",
      "calls-old-leads",
      "Identify and contact eligible previous leads",
      "We connect the agent to your existing lead database. We agree on which previous leads should be contacted and configure the system to call those people.",
      "Your business can revisit opportunities it has already paid to acquire."
    ],
    [
      "intent",
      "identifies-buying-intentions",
      "Identify renewed interest",
      "The agent introduces your business, asks whether the person is still interested and finds out whether their circumstances or requirements have changed.",
      "Your sales team can identify people who may now be ready to buy."
    ],
    [
      "questions",
      "answers-questions",
      "Answer updated questions",
      "The agent uses your current approved business information to answer questions about your offer.",
      "Previous leads can receive updated information before deciding whether to move forward."
    ],
    [
      "follow",
      "follows-up-with-leads",
      "Follow up after reactivation",
      "We configure what happens when a previous lead expresses interest but isn't ready to proceed immediately. The system can arrange further contact attempts according to the agreed process.",
      "Your business can continue working with renewed opportunities instead of losing them again."
    ],
    [
      "qualify",
      "collects-lead-information qualifies-leads",
      "Qualify interested leads",
      "The agent asks your qualification questions and collects updated information about the customer's requirements and circumstances.",
      "Your sales team receives more information about which reactivated leads are suitable."
    ],
    [
      "objections",
      "handles-objections",
      "Address routine concerns",
      "We configure the agent to respond to approved objections and refer more complicated concerns to your employees.",
      "Interested previous leads can receive the information they need to consider the next step."
    ],
    [
      "book",
      "checks-appointment-availability books-appointments",
      "Book appointments",
      "If the person qualifies and wants to speak to your sales team, the agent checks your calendar and arranges an appointment.",
      "Your business can generate additional appointments from its existing lead database."
    ],
    [
      "transfer",
      "routes-calls-to-staff flags-requests-requiring-staff",
      "Pass conversations to employees",
      "The system directs suitable requests to employees according to your agreed handoff rules.",
      "Employees can concentrate on renewed opportunities that need their attention."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure the agent to use the supported languages required by your previous leads.",
      "More eligible contacts can participate in the reactivation conversation."
    ],
    [
      "crm",
      "updates-the-crm",
      "Record updated lead information",
      "The system saves the customer's renewed interest, qualification information, conversation outcome and next step in your CRM.",
      "Your employees can distinguish people who are interested again from those who aren't ready to proceed."
    ]
  ],
  "guardian": [
    [
      "remind",
      "sends-appointment-reminders",
      "Detect upcoming appointments",
      "We connect the agent to your appointment information and configure when reminders should be sent or calls should be made. The appointment schedule determines when the reminder is triggered.",
      "Your employees don't need to manually check every upcoming appointment and contact each customer."
    ],
    [
      "confirm",
      "confirms-appointments",
      "Confirm attendance",
      "The agent contacts the customer, reminds them about their appointment and checks whether they still plan to attend.",
      "Your business can identify confirmed appointments and customers who may need another time."
    ],
    [
      "change",
      "communicates-appointment-updates",
      "Communicate appointment changes",
      "When appointment details change, the system uses the updated booking information to notify the customer according to your agreed process.",
      "Customers can receive updated appointment information without employees sending each notification manually."
    ],
    [
      "reschedule",
      "checks-appointment-availability reschedules-appointments",
      "Check availability and reschedule",
      "When a customer needs another time, the agent checks your connected calendar, discusses available times and updates the appointment according to your booking rules.",
      "Your business can retain appointments that might otherwise be cancelled completely."
    ],
    [
      "cancel",
      "communicates-appointment-cancellations",
      "Communicate cancellations",
      "The system follows your approved cancellation process and communicates the relevant information to the customer.",
      "Your employees and customers can receive more consistent information about cancelled appointments."
    ],
    [
      "message",
      "sends-appointment-messages",
      "Send appointment details",
      "When WhatsApp is connected and the required templates are approved, the system can send booking confirmations, rescheduling details and cancellation messages.",
      "Customers receive written appointment information without employees having to send those messages manually."
    ],
    [
      "questions",
      "answers-questions",
      "Answer appointment questions",
      "We provide the agent with approved information about appointment locations, requirements and policies.",
      "Customers can receive routine appointment information without waiting for your staff."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure supported languages for appointment reminders and conversations.",
      "More customers can understand their appointment information."
    ],
    [
      "transfer",
      "flags-requests-requiring-staff",
      "Flag requests that need staff",
      "The agent identifies appointment requests that fall outside its approved responsibilities and flags them for your team.",
      "Employees can concentrate on appointment issues that require their involvement."
    ],
    [
      "crm",
      "updates-the-crm",
      "Save appointment outcomes",
      "The system records the outcome of the conversation and any required next step in the connected CRM.",
      "Your team can see which appointments were confirmed, changed or require attention."
    ]
  ],
  "support": [
    [
      "questions",
      "answers-questions",
      "Build the agent's business knowledge",
      "We collect your approved FAQs, services, prices, policies and other business information. The agent uses that information when customers ask questions.",
      "Customers can receive answers to routine questions without waiting for an employee."
    ],
    [
      "account",
      "handles-account-enquiries",
      "Handle account enquiries",
      "Where the required account information is available and the access is approved, the agent can use it to answer supported questions about a customer's account.",
      "Your employees spend less time retrieving and communicating routine account information."
    ],
    [
      "request",
      "handles-customer-requests",
      "Handle supported customer requests",
      "We agree on which requests the agent is allowed to complete and connect the systems it needs to perform those actions. When a customer makes a supported request, the agent follows that process.",
      "Your business can complete more routine requests without an employee handling every step."
    ],
    [
      "transfer",
      "routes-calls-to-staff flags-requests-requiring-staff",
      "Transfer or flag complicated requests",
      "We configure the circumstances in which the agent must involve an employee. The agent collects the necessary information and transfers or flags the request.",
      "Employees can focus on situations that require their authority or judgement."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure and test the languages your customers need for support conversations.",
      "Your business can assist a wider range of customers."
    ],
    [
      "crm",
      "updates-the-crm",
      "Record the support conversation",
      "The system saves the relevant conversation information, request outcome and next step in the connected CRM.",
      "Employees can see what the customer requested and whether further work is needed."
    ]
  ],
  "payments": [
    [
      "remind",
      "sends-payment-reminders",
      "Identify payments that need reminders",
      "We agree on the payment information and reminder rules the system needs. The system uses that information to identify when a customer should receive a payment reminder.",
      "Payment reminders can take place without employees manually checking every payment."
    ],
    [
      "follow",
      "follows-up-on-unpaid-invoices",
      "Follow up on unpaid invoices",
      "We configure when customers with unpaid invoices should be contacted. The agent contacts those customers according to the agreed follow-up process.",
      "Your business can follow up on outstanding invoices more consistently."
    ],
    [
      "questions",
      "answers-questions handles-account-enquiries",
      "Answer routine payment questions",
      "We give the agent your approved payment policies and the account information it is permitted to use.",
      "Customers can receive routine payment information without waiting for an employee."
    ],
    [
      "plan",
      "supports-payment-plans",
      "Support approved payment plans",
      "The agent can explain and support payment plans according to your approved payment policies. Requests that require a new decision are referred to your employees.",
      "Customers can receive information about available payment arrangements while employees retain control of exceptional cases."
    ],
    [
      "transfer",
      "routes-calls-to-staff flags-requests-requiring-staff",
      "Escalate disputes and exceptional cases",
      "We configure when a payment conversation needs to be handled by an employee. The system passes the relevant information to the appropriate person.",
      "Employees can concentrate on disputed invoices and cases requiring their involvement."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure supported languages for payment conversations.",
      "More customers can understand the information about their outstanding payments."
    ],
    [
      "crm",
      "updates-the-crm",
      "Record payment follow-up outcomes",
      "The system saves the outcome of the conversation and the next action required in the connected records.",
      "Employees can see which customers have been contacted and which cases still need attention."
    ]
  ],
  "reviews": [
    [
      "trigger",
      "requests-customer-reviews",
      "Identify customers who should receive a review request",
      "We agree on which customers should be contacted after receiving your service and when those requests should take place. We configure the process using the customer information available in your systems.",
      "Your employees don't need to remember every customer who should receive a review request."
    ],
    [
      "review",
      "requests-customer-reviews",
      "Contact customers and request genuine reviews",
      "The agent contacts eligible customers and asks them to share their experience with your business according to your approved process.",
      "More customers can receive an opportunity to leave a genuine review."
    ],
    [
      "language",
      "speaks-multiple-languages",
      "Communicate in supported languages",
      "We configure the supported languages your customers require for those conversations.",
      "More customers can understand the review request."
    ],
    [
      "crm",
      "updates-the-crm",
      "Record the contact outcome",
      "Where CRM integration is configured, the system records the outcome of the review-request conversation.",
      "Your employees can see which customers have been contacted."
    ]
  ],
  "dashboard": [
    [
      "activity",
      "displays-agent-activity displays-call-records",
      "Display agent activity and call records",
      "We build a dashboard that shows the agent's activity and recorded conversations. You can view call information by the available agent and time period.",
      "Your business can see how much work the agents are performing."
    ],
    [
      "record",
      "provides-call-playback displays-call-transcripts",
      "Provide call playback and transcripts",
      "Where recordings are enabled, the dashboard allows your team to listen to calls and read their transcripts.",
      "You can review what customers said and how the agent responded."
    ],
    [
      "results",
      "displays-confirmed-bookings displays-failed-requests",
      "Display bookings and failed requests",
      "The dashboard shows confirmed bookings and requests the agents couldn't complete.",
      "Your team can distinguish completed tasks from requests that still need attention."
    ],
    [
      "score",
      "displays-call-quality-scores",
      "Display quality scores",
      "The dashboard displays the quality scores assigned to scored calls. Your team can use those scores to identify conversations that need reviewing.",
      "Your business can identify potential quality problems without manually reviewing every conversation first."
    ]
  ],
  "crm": [
    [
      "connect",
      "connects-to-the-existing-crm",
      "Connect your existing CRM",
      "We check which CRM your business uses and configure the connection where it is compatible with the agreed system.",
      "Your agents and customer records can work together instead of operating as separate systems."
    ],
    [
      "fields",
      "saves-lead-information",
      "Save lead information",
      "We map the information collected during conversations to the corresponding fields in your CRM.",
      "Your employees spend less time entering qualification and customer information manually."
    ],
    [
      "outcome",
      "saves-call-outcomes saves-conversation-summaries",
      "Save call outcomes and summaries",
      "After a conversation, the system records the call outcome and a summary in the relevant CRM record.",
      "Your team can see what happened during the conversation."
    ],
    [
      "next",
      "saves-next-steps",
      "Save the next step",
      "We configure the system to record the agreed next action after each conversation.",
      "Your employees can see which opportunities or requests need further attention."
    ]
  ]
};
export const actions:Record<string,string>={
  "inbound": "answer incoming calls and help suitable callers progress through your sales process",
  "speed": "contact new leads sooner, qualify them and arrange suitable appointments",
  "revival": "identify renewed sales opportunities from your existing lead database",
  "guardian": "remind customers, confirm attendance and preserve suitable bookings through rescheduling",
  "support": "answer routine customer questions and complete supported service requests",
  "payments": "contact customers about outstanding invoices and perform routine payment follow-up",
  "reviews": "request genuine reviews from eligible customers consistently",
  "dashboard": "give your team clearer information about calls, bookings and agent performance",
  "crm": "record customer information and next steps directly in your CRM"
};
export const problemFunctions:Record<string,Record<string,string>>={
  "problem-1": {
    "inbound": "answer"
  },
  "problem-2": {
    "inbound": "answer hours"
  },
  "problem-3": {
    "inbound": "book",
    "speed": "book",
    "revival": "book"
  },
  "problem-4": {
    "inbound": "transfer"
  },
  "problem-5": {
    "speed": "contact"
  },
  "problem-6": {
    "speed": "contact intent"
  },
  "problem-7": {
    "speed": "qualify intent",
    "inbound": "qualify"
  },
  "problem-8": {
    "speed": "follow",
    "revival": "follow"
  },
  "problem-9": {
    "revival": "old intent"
  },
  "problem-11": {
    "revival": "follow"
  },
  "problem-12": {
    "guardian": "remind confirm message"
  },
  "problem-15": {
    "guardian": "reschedule change message"
  },
  "problem-18": {
    "support": "questions account",
    "inbound": "questions"
  },
  "problem-21": {
    "support": "request transfer"
  },
  "problem-24": {
    "reviews": "trigger review"
  },
  "problem-25": {
    "dashboard": "record score activity results"
  },
  "problem-26": {
    "crm": "connect fields outcome next"
  },
  "problem-28": {
    "inbound": "answer questions",
    "speed": "contact qualify",
    "revival": "old follow",
    "guardian": "remind confirm reschedule",
    "support": "questions request",
    "payments": "remind follow plan",
    "reviews": "trigger review",
    "crm": "fields outcome next"
  },
  "problem-29": {
    "inbound": "objections",
    "speed": "objections",
    "revival": "objections"
  },
  "problem-30": {
    "inbound": "language",
    "speed": "language",
    "revival": "language",
    "guardian": "language",
    "support": "language",
    "payments": "language",
    "reviews": "language"
  }
};
export const differentiations=[
  [
    "Custom conversation design",
    "Many preconfigured AI tools give you a conversation structure that you then need to adapt. We first look at how your customers enter your business, how your employees qualify them and what happens after each conversation. We then design the agents around those steps."
  ],
  [
    "Client-approved business information",
    "When an AI system generates answers without using approved business information, it can give customers information that doesn't match your offer. We collect your prices, services, policies and FAQs, obtain your approval and define what the agent should do when that information doesn't answer a customer's question."
  ],
  [
    "Connected business systems",
    "Many standalone AI tools focus on the conversation itself. We also build the connections to the relevant systems. That allows information collected during the conversation to be used to update your CRM, arrange appointments or send approved confirmations."
  ],
  [
    "Done-for-you implementation",
    "If you buy AI voice software yourself, someone still needs to design the conversations, configure the agent, connect your systems and test the workflows. Our team undertakes that implementation work for you."
  ],
  [
    "Design approval",
    "Before we build the live system, we design how the agent will speak to your customers, what it will ask and what actions it can perform. You review and approve that design."
  ],
  [
    "Testing before launch",
    "We build the system in a development environment and test it before connecting it to your customers. We test expected conversations, unusual situations and the connected systems. You can also call the test agent yourself before launch."
  ],
  [
    "Conversation monitoring",
    "A call count tells you how many conversations the system handled. We also collect information about what happened during those conversations, including their outcomes and quality scores, so we can identify calls that need attention."
  ],
  [
    "Ongoing optimization",
    "After launch, we review actual customer conversations and use that information to identify improvements. Where ongoing management is included, we continue reviewing and improving the system as agreed."
  ],
  [
    "Client ownership",
    "We structure the reference implementation so your business owns its key accounts and customer information, including the telephone account, WhatsApp Business Account, CRM location, voice-agent organization, recordings and transcripts. We receive the access needed to build and manage the system."
  ],
  [
    "Structured implementation and handoff",
    "Our team follows six defined stages: access and inputs, design, build, test, launch and hypercare. Each stage has requirements that must be completed before moving forward. We also structure the handoff so your business retains control of its key assets."
  ]
];
export const phases=[
  [
    "Access and inputs",
    "2–3 days",
    "Collect information, system access and escalation contacts. Approve the client profile."
  ],
  [
    "Design",
    "3–5 days",
    "Design conversations and workflows. Obtain the client's written approval."
  ],
  [
    "Build",
    "5–10 days",
    "Configure agents, build workflows and connect systems in development."
  ],
  [
    "Test",
    "3–5 days",
    "Test conversations, unusual situations and integrations. Produce a test report."
  ],
  [
    "Launch",
    "1 day",
    "Connect production systems and test each step as it goes live."
  ],
  [
    "Hypercare",
    "14 days",
    "Review live calls, investigate low-scoring conversations and produce a written summary."
  ]
];
export const previousSolutions=[
  [
    "No previous solution",
    "",
    ""
  ],
  [
    "Previous AI agent — unable to book appointments",
    "Your previous agent could speak to customers, but your employees still needed to arrange appointments. So it handled the conversation without completing the task you needed it to complete.",
    "We connect the agent to your calendar and configure your qualification and booking rules. When a suitable customer wants an appointment, the agent can check availability and complete the booking."
  ],
  [
    "Previous AI agent — incorrect information",
    "Your previous agent gave customers information that didn't match what your business offered. Your employees then had to correct that information.",
    "We collect and obtain your approval of the business information, configure the agent to use it and test its answers before launch."
  ],
  [
    "Previous AI agent — unnatural conversations",
    "Your customers struggled to communicate with the previous agent. The agent couldn't always understand what they were trying to explain.",
    "We agree on the voice and conversation design with you, test different customer responses before launch and review actual conversations afterwards to identify improvements."
  ],
  [
    "Previous AI agent — no CRM integration",
    "The previous agent handled calls, but your employees still needed to enter the information from those calls into your CRM.",
    "We connect the agent to your CRM and map the information to the correct fields. The system records the customer's information, call outcome and next step."
  ],
  [
    "Previous AI agent — insufficient follow-up",
    "Your previous system contacted new leads, but when someone didn't answer or wasn't ready to proceed, employees still needed to follow up manually.",
    "We define what happens after each call outcome and build the agreed follow-up process around those outcomes."
  ],
  [
    "Traditional chatbot",
    "Customers could select predefined options, but when their requirements didn't match those options, employees still needed to get involved.",
    "We configure conversational AI around your approved business information and connect the systems needed to complete supported requests."
  ],
  [
    "CRM automation",
    "Your CRM notified employees when a lead needed to be contacted, but your employees still needed to make the call.",
    "We connect our AI agents to the relevant CRM events so those events can trigger the actual call, rather than only create an employee task."
  ],
  [
    "Outsourced call centre",
    "The call centre gave you additional people to handle calls, but your business still relied on those people and on manual handoffs to your employees.",
    "Our agents can handle suitable routine conversations and record the relevant information directly in your connected systems. Employees remain responsible for conversations requiring their involvement."
  ],
  [
    "Internally built AI system",
    "Your team built the initial system, but it also needed to maintain the workflows, investigate problems and make changes as your business requirements changed.",
    "Our team undertakes the design, build, integration and testing. Under an ongoing management arrangement, we can also maintain and improve the system."
  ],
  [
    "Previous provider — no ongoing optimization",
    "Your previous provider delivered the agent, but nobody consistently reviewed the live calls and identified what needed to change.",
    "Our implementation includes a period of close monitoring after launch. Under an ongoing management arrangement, we continue reviewing actual call performance and making agreed improvements."
  ],
  [
    "Previous provider — restricted account ownership",
    "Your previous provider controlled important accounts, which made it difficult for your business to continue using the system independently.",
    "We structure the reference system around client ownership of key accounts and customer information. We receive the access needed to build and manage the system."
  ]
];
export const proofs=[
  [
    "Brickhouse Properties",
    "Let me show you a demonstration of an agent we've built for a real estate business. The investor explains that he wants to buy additional properties. Our agent asks about his goals, budget and preferred locations. It answers questions about Dubai, Abu Dhabi, property prices and running costs, then books a video consultation. The system sends the appointment details through WhatsApp. That shows you how our agent conducts a conversation and completes a booking in the same process."
  ],
  [
    "Build & Handoff SOP",
    "This is the process our team follows when building your system. We collect your business information, obtain your approval of the design, build the agents and workflows, test the conversations and integrations, and monitor live calls after launch. You can see what needs to be completed at each stage."
  ],
  [
    "Country club — performance records",
    "In one of our country club implementations, the agent handled 52,884 calls. We recorded call outcomes, transfers to employees, average call length and detected negative sentiment. The case study reports that 78% of the calls were warm transfers to employees. That shows how we can measure the conversations our systems handle."
  ],
  [
    "Tite Home Solar — speed and performance",
    "In our Tite Home Solar case study, we connected the agent to the client's lead generation process. The agent called new leads within 30 seconds and booked approximately 40% of those leads. The case study reports that the agent outperformed the client's human sales representatives."
  ],
  [
    "Connected system architecture",
    "Our reference system connects the voice agent to the CRM, calendar and WhatsApp through automated workflows. The agent can collect information, initiate a supported action and record what happened in the conversation. This is the structure we use to connect the different parts of the system."
  ],
  [
    "TruePremier — handling high call volumes",
    "For TruePremier Financial Network, we built two AI voice agents that handled more than 33,000 incoming and outgoing calls a day. That demonstrates the volume of conversations our implementation handled."
  ]
];
export const productCases=[
  {
    "name": "Golf & country clubs",
    "industry": "Golf & hospitality · Inbound",
    "stats": [
      [
        "200,000+",
        "Calls handled"
      ],
      [
        "~100%",
        "Pickup rate"
      ]
    ],
    "challenge": "Four country clubs needed to answer incoming calls while their employees were busy serving members.",
    "solution": "We built inbound AI voice systems to handle incoming calls, answer enquiries and transfer appropriate calls to staff.",
    "results": "According to our 2026 client case studies, the four systems handled more than 200,000 calls with an approximately 100% pickup rate.",
    "source": "Precision Talks Case Studies — pages 4–9"
  },
  {
    "name": "TruePremier Financial Network",
    "industry": "Debt consolidation · Inbound & outbound",
    "stats": [
      [
        "33,000+",
        "Daily calls"
      ],
      [
        "$500K",
        "Reported additional revenue"
      ]
    ],
    "challenge": "The client's team needed to handle more incoming calls and contact more leads from advertising campaigns.",
    "solution": "We built two agents. One handled inbound calls and the other contacted leads generated by their advertising campaigns.",
    "results": "The systems handled more than 18,000 outbound calls and 15,000 inbound calls a day. The client reported an additional $500,000 in revenue in one month.",
    "source": "Precision Talks Case Studies — pages 10–13"
  },
  {
    "name": "Tite Home Solar",
    "industry": "Solar · Speed-to-lead",
    "stats": [
      [
        "Under 30s",
        "Response time"
      ],
      [
        "~40%",
        "Leads booked"
      ],
      [
        "472",
        "Monthly leads"
      ],
      [
        "$250K+",
        "Reported additional revenue"
      ]
    ],
    "challenge": "The business received around 472 leads a month. Its sales team couldn't contact every lead within seconds.",
    "solution": "We connected the voice agent to the client's lead generation process and built a follow-up system within its CRM.",
    "results": "The agent called new leads within 30 seconds and booked approximately 40% of those leads. The case study reports more than $250,000 in additional revenue and that the agent outperformed the client's human representatives.",
    "source": "Precision Talks Case Studies — pages 14–17"
  },
  {
    "name": "Superior Roofing",
    "industry": "Roofing · Outbound booking",
    "stats": [
      [
        "342",
        "Leads"
      ],
      [
        "72",
        "Inspections booked"
      ],
      [
        "48",
        "Jobs closed"
      ],
      [
        "$372K+",
        "Total revenue in 30 days"
      ]
    ],
    "challenge": "The business wanted to turn more of its advertising leads into booked inspections and closed jobs.",
    "solution": "We combined advertising campaigns with AI voice automation that contacted leads and booked roof inspections.",
    "results": "Within 30 days, the campaigns generated 342 leads, the system booked 72 inspections and the business closed 48 jobs, generating more than $372,000 in total revenue.",
    "source": "Precision Talks Case Studies — pages 18–20"
  }
];
export const confirmations=[
  "So based on everything we've gone through, can you see how the system we'd build for your business would address the problems you mentioned earlier?",
  "Can you see why building the agents around your actual business process would be important in your situation?",
  "Can you see how connecting the agents to your existing systems would allow us to automate more than just the customer conversation?",
  "Can you see how what we're proposing addresses the specific problems you experienced with your previous solution?",
  "Does the way we design, test and monitor the agents address your concerns about having AI speak to your customers?",
  "Is there any part of the system or how we'd implement it that you're still unsure about?"
];

// Recordings identified in the official updated Precision Talks pitch (slides 02–06).
// The pitch link is confirmed; individual audio URLs have not been verified.
export const recordedDemoPitchUrl="https://www.precisiontalks.com/pitch";
export const recordedDemos: {title:string;duration:string;slide:string;script:string|null;matches:[string,string,string][]}[]=[
  {
    "title": "Amira Dermatology & Aesthetics — Speed-to-lead",
    "duration": "4:00",
    "slide": "02",
    "script": "Let me play you a recorded conversation from our Speed-to-Lead Agent. Taylor submitted a form about skin rejuvenation and laser hair removal. Meeral calls her, qualifies her, answers her questions about the treatments and translates her requested appointment itinerary into Arabic. You can hear how the agent handles a new enquiry.",
    "matches": [
      [
        "problem-5",
        "speed",
        "contact"
      ],
      [
        "problem-6",
        "speed",
        "contact intent"
      ],
      [
        "problem-7",
        "speed",
        "qualify intent"
      ],
      [
        "problem-30",
        "speed",
        "language"
      ],
      [
        "problem-28",
        "speed",
        "contact qualify questions"
      ]
    ]
  },
  {
    "title": "Amira Dermatology & Aesthetics — Inbound",
    "duration": "3:57",
    "slide": "03",
    "script": "Let me play you an incoming call handled by our agent Meeral. The caller starts speaking in English and then switches to Arabic. Meeral continues the conversation in Arabic, answers the caller's questions and handles the booking. You can hear how the agent responds in the caller's preferred language and completes the booking.",
    "matches": [
      [
        "problem-1",
        "inbound",
        "answer"
      ],
      [
        "problem-3",
        "inbound",
        "book"
      ],
      [
        "problem-18",
        "inbound",
        "questions"
      ],
      [
        "problem-18",
        "support",
        "questions"
      ],
      [
        "problem-21",
        "support",
        "request"
      ],
      [
        "problem-30",
        "inbound",
        "language"
      ],
      [
        "problem-28",
        "inbound",
        "answer questions book"
      ],
      [
        "problem-28",
        "support",
        "questions request"
      ]
    ]
  },
  {
    "title": "Amira Dermatology & Aesthetics — Lead revival",
    "duration": "2:18",
    "slide": "04",
    "script": "Let me play you a recording of our Lead Revival Agent. Patrick previously enquired about laser hair removal for his wife but never booked. Omar contacts him again, reopens the enquiry and books a consultation for his wife. You can hear how the agent turns a previous enquiry into a new appointment opportunity.",
    "matches": [
      [
        "problem-9",
        "revival",
        "old intent"
      ],
      [
        "problem-11",
        "revival",
        "follow"
      ],
      [
        "problem-3",
        "revival",
        "book"
      ],
      [
        "problem-28",
        "revival",
        "old follow"
      ]
    ]
  },
  {
    "title": "Amira Clinic — Customer revival",
    "duration": "2:58",
    "slide": "05",
    "script": "Let me play you a related demonstration of how we can contact previous customers. Sarah last visited the clinic eight months earlier. Omar refers to her previous visit, presents the clinic's offer, introduces other services and books an evening consultation. This shows how the system can reconnect with a previous customer, rather than an unconverted lead.",
    "matches": [
      [
        "problem-9",
        "revival",
        "old intent"
      ],
      [
        "problem-28",
        "revival",
        "old"
      ]
    ]
  },
  {
    "title": "Brickhouse Properties",
    "duration": "5:05",
    "slide": "06",
    "script": null,
    "matches": [
      [
        "problem-3",
        "inbound",
        "book"
      ],
      [
        "problem-3",
        "speed",
        "book"
      ],
      [
        "problem-3",
        "revival",
        "book"
      ],
      [
        "problem-7",
        "inbound",
        "qualify"
      ],
      [
        "problem-7",
        "speed",
        "qualify intent"
      ],
      [
        "problem-18",
        "inbound",
        "questions"
      ],
      [
        "problem-18",
        "support",
        "questions"
      ],
      [
        "problem-21",
        "support",
        "request"
      ],
      [
        "problem-28",
        "inbound",
        "questions qualify book"
      ],
      [
        "problem-28",
        "speed",
        "qualify questions"
      ],
      [
        "problem-28",
        "support",
        "questions request"
      ]
    ]
  }
];
