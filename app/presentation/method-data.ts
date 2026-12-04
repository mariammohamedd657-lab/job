// Approved method scripts; proof and case study mappings are provisional.
export type MethodBranch={works:string;better:string;e:number[];c:number[]};
export const branches:Record<string,MethodBranch>={
  "problem-1": {
    "works": "When a potential customer calls your business and nobody answers, you lose the opportunity to speak to that person. AI voice automation allows your business to answer incoming calls without waiting for an employee to become available.",
    "better": "Even if you hire more employees, there will still be times when they're already on a call, attending to another customer or completing another task. AI voice automation reduces your dependence on an employee being available at the exact moment someone calls.",
    "e": [
      0,
      3
    ],
    "c": [
      0,
      1
    ]
  },
  "problem-2": {
    "works": "Your customers can call your business at any time. AI voice automation allows your business to continue answering enquiries even when your employees have finished working.",
    "better": "To achieve the same coverage with employees, you would need people working different shifts, including evenings and weekends. With AI voice automation, you can provide that coverage without staffing every shift separately.",
    "e": [
      0
    ],
    "c": [
      0
    ]
  },
  "problem-3": {
    "works": "When a customer expresses interest during a call, AI voice automation can check available appointment times and arrange a booking during that same conversation.",
    "better": "If someone has to take the customer's details and arrange the appointment later, you're adding another task and another opportunity for that booking to be missed. Automation allows the business to complete those tasks within the same conversation.",
    "e": [
      4
    ],
    "c": [
      3,
      2
    ]
  },
  "problem-4": {
    "works": "AI voice automation can identify why someone is calling and direct the conversation to the appropriate employee or department.",
    "better": "Instead of relying entirely on someone to remember who handles each type of enquiry, automation can follow the same transfer rules each time. If an employee is unavailable, the system can follow an agreed alternative process, where configured.",
    "e": [
      5
    ],
    "c": [
      0
    ]
  },
  "problem-5": {
    "works": "When someone submits an enquiry, they're interested at that particular moment. AI voice automation allows you to contact them shortly after they submit their details, while that interest is still there.",
    "better": "With a manual process, someone has to notice that the lead has come in, become available and then make the call. With automation, the arrival of the lead can trigger the call directly. You're removing the time between receiving the lead and an employee becoming available.",
    "e": [
      1,
      2
    ],
    "c": [
      2,
      1,
      3
    ]
  },
  "problem-6": {
    "works": "AI voice automation allows businesses to automatically initiate contact with new leads instead of waiting for someone to call them manually.",
    "better": "You're already spending money generating those leads. If your employees don't contact them, you're not giving those leads an opportunity to become customers. Automation makes the initial contact a part of the process rather than a task someone needs to remember.",
    "e": [
      2,
      3
    ],
    "c": [
      2,
      1,
      3
    ]
  },
  "problem-7": {
    "works": "AI voice automation allows you to ask leads your qualification questions during the initial conversation. You can establish whether someone is suitable before your sales team spends more time speaking to them.",
    "better": "Rather than having your sales team spend time speaking to everyone and finding out later that some people aren't qualified, automation can collect that information earlier. Your sales team can then spend more time speaking to people who meet your requirements.",
    "e": [
      1,
      2,
      4
    ],
    "c": [
      2
    ]
  },
  "problem-8": {
    "works": "Not everyone is going to answer the first time you call them. AI voice automation allows you to make further contact attempts according to an agreed follow-up process.",
    "better": "Your employees are constantly receiving new leads while still having to follow up with the previous ones. Automation allows those follow-ups to continue without depending on an employee remembering when each person needs to be contacted again.",
    "e": [],
    "c": [
      2
    ]
  },
  "problem-9": {
    "works": "Some of the people who didn't buy from you previously may still be interested. AI voice automation allows you to contact those people again and find out whether they're now in a position to move forward.",
    "better": "Rather than continually spending money to generate new leads, you can also work with the leads you've already paid to acquire. Automation allows you to do that without taking your sales team away from the new opportunities they're currently handling.",
    "e": [],
    "c": []
  },
  "problem-11": {
    "works": "Once a previous lead expresses interest again, AI voice automation can continue following up with that person according to your agreed process.",
    "better": "There's little value in spending time reactivating a lead if nobody follows up with them afterwards. Automation allows you to continue working with that lead instead of relying on someone to remember to contact them again.",
    "e": [],
    "c": []
  },
  "problem-12": {
    "works": "AI voice automation allows businesses to contact customers before their appointments, remind them of the appointment and establish whether they're still planning to attend.",
    "better": "Your employees don't have to check every upcoming appointment and manually contact every customer. Automation can initiate those reminders based on the appointment time, giving customers an opportunity to confirm or request a different time.",
    "e": [],
    "c": []
  },
  "problem-15": {
    "works": "When a customer can no longer attend an appointment, AI voice automation can check other available times and help them arrange another appointment.",
    "better": "Instead of exchanging multiple messages or waiting for an employee to check the calendar and call the customer back, automation can handle the rescheduling during the conversation. That reduces the work involved in keeping the appointment.",
    "e": [],
    "c": []
  },
  "problem-18": {
    "works": "AI voice automation allows businesses to provide answers to common customer questions using the information the business has approved.",
    "better": "Your employees may be answering the same questions repeatedly throughout the day. Automation allows customers to receive those answers without waiting for an employee, while your employees remain available for questions that require their involvement.",
    "e": [
      4
    ],
    "c": [
      0
    ]
  },
  "problem-21": {
    "works": "AI voice automation allows businesses to identify what customers need and handle supported requests or direct those requests to the appropriate person.",
    "better": "Rather than having every customer request compete for your employees' time, automation can handle routine requests and leave the more complicated requests to your team.",
    "e": [],
    "c": []
  },
  "problem-24": {
    "works": "AI voice automation allows businesses to contact customers after they've received a service and ask them to share their experience.",
    "better": "Your employees are usually focused on serving the next customer once a sale is complete. Automation allows the business to continue requesting reviews without relying on employees remembering to contact every previous customer.",
    "e": [],
    "c": []
  },
  "problem-25": {
    "works": "AI voice systems can record conversations, produce written transcripts and assess conversations against agreed quality requirements, subject to recording permissions.",
    "better": "Instead of relying entirely on employees to explain what happened during their calls, you can review the conversations themselves. You can see what customers asked, how their enquiries were handled and where the process needs improvement.",
    "e": [
      6
    ],
    "c": []
  },
  "problem-26": {
    "works": "AI voice automation allows information collected during conversations to be transferred directly into the business's CRM.",
    "better": "With a manual process, employees have to speak to customers, remember the information they collected and then enter it into the CRM. Automation can remove that separate data-entry task and reduce the risk of information being forgotten or entered incorrectly.",
    "e": [],
    "c": []
  },
  "problem-28": {
    "works": "AI voice automation allows businesses to assign repetitive tasks to an automated system, leaving employees with more time for tasks that require their involvement.",
    "better": "If your employees are already struggling to handle their workload, one option is to hire more employees. But that means additional salaries, training and management. Another option is to remove some of the repetitive work from their existing workload, so they can spend their time on tasks that require their skills.",
    "e": [
      0,
      3,
      5
    ],
    "c": [
      0,
      1
    ]
  },
  "problem-29": {
    "works": "AI voice automation allows businesses to provide approved answers to common customer concerns during conversations.",
    "better": "Different employees may respond differently to the same concern. Automation allows your business to provide a consistent, approved response and refer more complicated concerns to your sales team.",
    "e": [],
    "c": []
  },
  "problem-30": {
    "works": "AI voice automation allows businesses to communicate with customers in different languages, including changing languages during a conversation when supported.",
    "better": "Normally, if a customer speaks a language your employee doesn't speak, you need to find another employee who can help them. With multilingual AI voice automation, your business can serve customers in more languages without necessarily hiring a separate employee for each language.",
    "e": [],
    "c": []
  }
};
export const evidence=[
  {
    "name": "Actual client call-handling results",
    "type": "Measured client results",
    "script": "We've already implemented AI voice automation across four country clubs. The systems have handled over 200,000 incoming calls, with an approximately 100% pickup rate, operating during the day and at night.",
    "source": "Case Studies — page 4"
  },
  {
    "name": "Lead response time study",
    "type": "Research cited in sales deck",
    "script": "A lead response study found that the odds of qualifying a lead were around 21 times higher when the business contacted them within five minutes rather than 30 minutes. So there is evidence that the time you take to respond affects your ability to qualify leads.",
    "source": "Original sales deck — Lead Response Time"
  },
  {
    "name": "AI compared with human representatives",
    "type": "Reported client comparison",
    "script": "We've already tested this with one of our solar clients. Their AI voice agent contacted all of their new leads within 30 seconds and booked approximately 40% of those leads. The agent outperformed the client's human sales representatives.",
    "source": "Case Studies — pages 14–16"
  },
  {
    "name": "High-volume call handling",
    "type": "Measured client results",
    "script": "One of our clients in debt consolidation uses two AI voice agents. Between those two agents, the business handles over 33,000 incoming and outgoing calls a day. So we've already seen AI voice automation handle large volumes of conversations in an actual business.",
    "source": "Case Studies — pages 10–11"
  },
  {
    "name": "Real customer conversation",
    "type": "Call demonstration",
    "script": "Let me show you an actual call from one of our real estate agents. During this conversation, the AI asks the investor about his goals, budget and preferred areas, answers his questions about Dubai and Abu Dhabi, and books a video consultation. The customer then receives the appointment details on WhatsApp.",
    "source": "Brickhouse Properties — Demo"
  },
  {
    "name": "AI can transfer calls to employees",
    "type": "Measured client results",
    "script": "In one of our country club implementations, the AI handled 52,884 calls, and 78% of those calls were transferred to members of staff. So the AI isn't necessarily replacing the conversation with your employees. It can also help customers reach them.",
    "source": "Case Studies — page 8"
  },
  {
    "name": "AI can produce measurable call records",
    "type": "Measured client results",
    "script": "For one of our clients, we were able to measure 52,884 calls and identify how many were successful, how many were transferred to staff, the average call duration and the percentage of calls with negative sentiment. We can use the information from those conversations to understand how the system is performing.",
    "source": "New sales deck — Visibility and Accountability"
  }
];
export const cases=[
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
    "challenge": "We worked with four country clubs that received calls throughout the day. Their employees were busy serving members, which meant they couldn't always be available to answer incoming calls.",
    "solution": "We implemented AI voice automation across all four clubs. The AI answered incoming calls during the day and at night, helped callers with their enquiries and transferred them to employees when they needed to speak to someone.",
    "results": "Across those four clubs, the systems handled over 200,000 calls, with an approximately 100% pickup rate. At one of the clubs, the average response time was just 1.4 seconds.",
    "source": "Case Studies — pages 4–9"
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
    "challenge": "One of our debt consolidation clients was generating a large number of leads through advertising. Their employees needed to contact those new leads quickly while also answering incoming calls. Their existing team couldn't keep up with the volume.",
    "solution": "We implemented two AI voice agents. One contacted new leads as they came in from advertising campaigns, and the other answered incoming calls from customers.",
    "results": "The system handled over 18,000 outbound calls and 15,000 inbound calls every day. The client reported an additional $500,000 in revenue in one month.",
    "source": "Case Studies — pages 10–13"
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
    "challenge": "One of our solar clients was generating around 472 leads a month. Their sales representatives couldn't contact every new lead within seconds, and the longer those leads waited, the more difficult it became to engage them.",
    "solution": "We implemented AI voice automation to contact each new lead within 30 seconds. We also built a follow-up system within their existing CRM to continue engaging their leads.",
    "results": "The system reached every lead and booked approximately 40% of them. Around 13% of those bookings turned into sales. The client case study reports over $250,000 in additional revenue, and the agent outperformed their human sales representatives.",
    "source": "Case Studies — pages 14–17"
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
    "challenge": "One of our roofing clients wanted to generate more jobs through advertising. They needed to contact new leads quickly and arrange inspections before those potential customers moved on to another provider.",
    "solution": "We ran their advertising campaigns and implemented AI voice automation to contact the leads, answer their questions and book roof inspections.",
    "results": "Within the first 30 days, the campaigns generated 342 leads, the system booked 72 inspections, and the business closed 48 jobs, generating over $372,000 in total revenue.",
    "source": "Case Studies — pages 18–20"
  }
];
