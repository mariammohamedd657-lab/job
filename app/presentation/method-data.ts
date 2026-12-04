// Method scripts: provider-neutral comparisons, shared evidence and case studies.
export type MethodBranch={works:string;better:string;comparisons:[string,string][];action:string;benefit:string;confirm:string;outcomes:Partial<Record<string,string>>;e:number[];c:number[]};
export type Evidence={name:string;type:string;script:string;source:string;note?:string;url?:string;stats?:[string,string][]};
export type MethodCase={name:string;industry:string;stats:[string,string][];challenge:string;solution:string;results:string;source:string;url?:string};
export const branches:Record<string,MethodBranch>={
  "problem-1": {
    "works": "An employee can only speak to one caller at a time. If another customer calls while that employee is busy, the customer may have to wait or hang up.\n\nAI voice systems can handle several calls at the same time, within their configured capacity. One customer doesn't necessarily have to wait for another customer's conversation to finish.",
    "better": "Every time you hire another employee, you increase the number of calls your team can handle at once. But if your call volume increases again, you may need to hire more people. AI automation allows you to increase that capacity without necessarily hiring another employee.",
    "e": [
      7,
      3,
      0
    ],
    "c": [
      0,
      1
    ],
    "comparisons": [
      [
        "Hiring more employees",
        "Every time you hire another employee, you increase the number of calls your team can handle at once. But if your call volume increases again, you may need to hire more people. AI automation allows you to increase that capacity without necessarily hiring another employee."
      ],
      [
        "Voicemail",
        "Voicemail allows customers to leave a message, but someone still needs to call them back. AI allows customers to ask questions and receive assistance during the first call."
      ],
      [
        "Traditional phone menus",
        "A traditional phone menu asks customers to choose from a list of options. AI allows customers to explain what they need in their own words."
      ]
    ],
    "action": "automating your incoming calls",
    "benefit": "speak to more of the people who are already trying to contact you",
    "confirm": "automating your incoming calls could be a better way of handling your call volume",
    "outcomes": {
      "closes": "By automating your incoming calls, your business can speak to more of the people who are already trying to contact you. That gives your sales team more opportunities to reach that target."
    }
  },
  "problem-2": {
    "works": "Your employees finish working at a certain time, but your customers can still have questions or want to make bookings after that time.\n\nAn AI voice system doesn't need an employee to be present to answer a call. It can continue answering questions and arranging appointments after your business closes.",
    "better": "If you hire someone to work overnight, you need to pay them for their shift even when nobody calls. Depending on how the AI system is priced, automation can allow you to pay more closely according to the number or duration of calls the system handles.",
    "e": [
      7,
      0
    ],
    "c": [
      0
    ],
    "comparisons": [
      [
        "Hiring employees for additional shifts",
        "If you hire someone to work overnight, you need to pay them for their shift even when nobody calls. Depending on how the AI system is priced, automation can allow you to pay more closely according to the number or duration of calls the system handles."
      ],
      [
        "Recorded out-of-hours messages",
        "A recorded message tells customers when you reopen. AI can also answer their questions and help them arrange an appointment before you reopen."
      ],
      [
        "Returning calls the following day",
        "When you call customers the following day, you need to reach them again. Answering their enquiries when they first contact you allows you to help them while they're already on the phone."
      ]
    ],
    "action": "answering enquiries outside your normal working hours",
    "benefit": "speak to potential customers it might otherwise miss",
    "confirm": "using AI to answer calls outside your working hours could help you serve more customers without extending your employees' working hours",
    "outcomes": {
      "revenue": "By answering enquiries outside your normal working hours, your business can speak to potential customers it might otherwise miss."
    }
  },
  "problem-3": {
    "works": "When a customer tells you during a call that they want to book an appointment, you already have that person on the phone.\n\nIf you end the conversation and arrange the booking later, you need to contact that person again.\n\nAI can check your calendar, discuss the available times with the customer and book the appointment before the call ends.",
    "better": "If an employee needs to call a customer back to arrange an appointment, the customer might not answer. Automated booking allows the business to arrange the appointment while the customer is already on the phone.",
    "e": [
      8,
      4
    ],
    "c": [
      3,
      2,
      6
    ],
    "comparisons": [
      [
        "Calling customers back",
        "If an employee needs to call a customer back to arrange an appointment, the customer might not answer. Automated booking allows the business to arrange the appointment while the customer is already on the phone."
      ],
      [
        "Sending booking links",
        "A booking link requires customers to open the link, choose a time and complete the booking themselves. AI can help them complete those steps during the conversation."
      ],
      [
        "Hiring scheduling employees",
        "Hiring scheduling employees increases the number of people available to arrange appointments. AI can handle several booking conversations without necessarily requiring a separate employee for each conversation."
      ]
    ],
    "action": "arranging appointments during customer conversations",
    "benefit": "give your sales team more opportunities to speak to interested customers",
    "confirm": "completing the booking during the first conversation could be a more effective way of turning interested leads into appointments",
    "outcomes": {
      "closes": "By arranging appointments during customer conversations, AI automation can give your sales team more opportunities to speak to interested customers."
    }
  },
  "problem-4": {
    "works": "When a customer calls your business, someone needs to understand why they're calling and identify who can help them.\n\nAI can ask the customer what they need, check the business's transfer rules and send the call to the appropriate person. If that person is unavailable, the system can follow another agreed procedure.",
    "better": "A receptionist needs to remember which employee or department handles each type of enquiry. AI can use the same agreed transfer rules during every conversation.",
    "e": [
      9,
      5
    ],
    "c": [
      0,
      8
    ],
    "comparisons": [
      [
        "Manual receptionists",
        "A receptionist needs to remember which employee or department handles each type of enquiry. AI can use the same agreed transfer rules during every conversation."
      ],
      [
        "Traditional phone menus",
        "A phone menu requires customers to decide which option matches their enquiry. AI allows customers to explain what they want and can identify the appropriate department from their explanation."
      ],
      [
        "Direct call forwarding",
        "Direct call forwarding sends calls to a predetermined number. AI can first find out why the customer is calling and then decide where the call should go."
      ]
    ],
    "action": "automating routine call transfers",
    "benefit": "help customers reach the appropriate employees",
    "confirm": "allowing AI to understand a customer's enquiry before transferring them could be more useful than asking every customer to navigate a fixed phone menu",
    "outcomes": {
      "workload": "By automating routine call transfers, AI can help customers reach the right employees without requiring someone to manually direct every call."
    }
  },
  "problem-5": {
    "works": "When someone fills in a form on your website, an employee normally needs to notice that enquiry, finish whatever they're doing and call the person.\n\nAI automation allows the submitted form to trigger the call itself. The customer doesn't need to wait for an employee to become available. The business can attempt to reach them while they're still interested.",
    "better": "Hiring more sales representatives can reduce waiting times, but someone still needs to notice each lead and make the call. Automation allows the lead itself to trigger that call.",
    "e": [
      1,
      2
    ],
    "c": [
      2,
      1,
      3
    ],
    "comparisons": [
      [
        "Hiring additional sales representatives",
        "Hiring more sales representatives can reduce waiting times, but someone still needs to notice each lead and make the call. Automation allows the lead itself to trigger that call."
      ],
      [
        "CRM notifications",
        "A CRM notification tells your employee that someone needs to be called. AI automation can make the call instead of simply telling an employee to make it."
      ],
      [
        "Automatic emails and text messages",
        "An automatic message can acknowledge the enquiry immediately. A voice conversation can also allow the customer to explain what they want, ask questions and arrange the next step."
      ]
    ],
    "action": "calling new leads sooner",
    "benefit": "speak to more potential customers while they're still interested",
    "confirm": "automating your initial calls could be a more effective way of reaching your leads while they're still interested",
    "outcomes": {
      "closes": "By calling new leads sooner, AI automation can help your business speak to more potential customers while they're still interested and give your sales team more opportunities to close deals."
    }
  },
  "problem-6": {
    "works": "Receiving a lead and calling that lead are two separate tasks when you handle them manually. Someone needs to notice the enquiry and remember to call the person.\n\nWith automation, the enquiry can trigger a call automatically. The business no longer depends entirely on an employee remembering to make the first contact attempt.",
    "better": "Assigning a lead to an employee tells you who is responsible for calling them. It doesn't mean that the employee has actually made the call. Automation can initiate the call itself.",
    "e": [
      1,
      10,
      2,
      3
    ],
    "c": [
      2,
      1,
      3
    ],
    "comparisons": [
      [
        "Assigning more leads to employees",
        "Assigning a lead to an employee tells you who is responsible for calling them. It doesn't mean that the employee has actually made the call. Automation can initiate the call itself."
      ],
      [
        "Spending more money on advertising",
        "More advertising brings more leads into your business, but it doesn't fix the reason your existing leads aren't being called. Automation allows you to work with the leads you're already paying for."
      ],
      [
        "Automatic diallers",
        "An automatic dialler can dial numbers for your employees, but employees still need to speak to the people who answer. AI can also conduct the initial conversation."
      ]
    ],
    "action": "automatically calling eligible new leads",
    "benefit": "give more of those leads an opportunity to become customers",
    "confirm": "automating those initial calls could help you make better use of the leads you're already paying for",
    "outcomes": {
      "revenue": "By automatically calling the eligible leads you're already receiving, your business can give more of those leads an opportunity to become customers."
    }
  },
  "problem-7": {
    "works": "Not everyone who contacts your business meets your requirements. But your employees may need to spend time speaking to them before they find that out.\n\nAI can ask customers your qualification questions during the first conversation. It can collect information about their needs, budget and circumstances, and check that information against your requirements.\n\nYour employees can then spend more time speaking to people who meet those requirements.",
    "better": "When your sales representatives qualify every lead themselves, they spend time speaking to people who may not be suitable for your offer. Automation can collect that information before a sales representative joins the conversation.",
    "e": [
      1,
      10,
      4,
      2
    ],
    "c": [
      2,
      6,
      5
    ],
    "comparisons": [
      [
        "Qualification by sales representatives",
        "When your sales representatives qualify every lead themselves, they spend time speaking to people who may not be suitable for your offer. Automation can collect that information before a sales representative joins the conversation."
      ],
      [
        "Hiring dedicated qualification employees",
        "A dedicated qualification team can reduce the workload of your sales representatives, but its capacity still depends on how many employees are available. AI can handle several routine qualification conversations at the same time."
      ],
      [
        "Qualification forms",
        "A form collects answers to questions. AI can also ask another question when an answer is unclear and allow the customer to ask questions of their own."
      ]
    ],
    "action": "collecting qualification information before your sales team speaks to a lead",
    "benefit": "give your representatives more time to speak to suitable customers",
    "confirm": "automating the initial qualification could help your sales representatives spend more time speaking to the right customers",
    "outcomes": {
      "closes": "By collecting qualification information before your sales team speaks to a lead, AI automation can give your representatives more time to speak to suitable customers and close deals."
    }
  },
  "problem-8": {
    "works": "Some of your leads won't answer the first time you call them. They might be working, driving or dealing with something else.\n\nAI automation can record the outcome of that first call and arrange another contact attempt at an appropriate time. Your employees don't need to remember which people still need to be contacted.",
    "better": "Your employees need to follow up with previous leads while also dealing with new ones. Automation allows those follow-ups to continue without taking the same amount of time away from your employees.",
    "e": [
      11
    ],
    "c": [
      2
    ],
    "comparisons": [
      [
        "Manual follow-up",
        "Your employees need to follow up with previous leads while also dealing with new ones. Automation allows those follow-ups to continue without taking the same amount of time away from your employees."
      ],
      [
        "CRM reminders",
        "A CRM reminder tells someone that a follow-up is due. AI can make that follow-up call itself."
      ],
      [
        "Fixed email and SMS sequences",
        "A fixed sequence sends customers a prepared message. AI can also speak to the customer, find out whether they're still interested and decide what should happen next based on their answer."
      ]
    ],
    "action": "automatically following up with leads who didn't answer the first time",
    "benefit": "create more opportunities from the leads it already has",
    "confirm": "automating follow-up could help your business contact more of the leads that would otherwise be forgotten",
    "outcomes": {
      "closes": "By automatically following up with leads who didn't answer the first time, your business can create more opportunities from the leads it already has."
    }
  },
  "problem-9": {
    "works": "Someone who couldn't buy from you six months ago might be ready to buy from you today. Their budget, circumstances or requirements may have changed.\n\nAI automation allows businesses to contact eligible previous leads, ask whether they're still interested and identify the people who are ready to speak to the sales team again.",
    "better": "You've already paid to acquire the leads in your database. Before spending more money bringing in new leads, you can use automation to find out whether some of your previous leads are interested again.",
    "e": [
      10
    ],
    "c": [],
    "comparisons": [
      [
        "Generating new leads",
        "You've already paid to acquire the leads in your database. Before spending more money bringing in new leads, you can use automation to find out whether some of your previous leads are interested again."
      ],
      [
        "Manual reactivation campaigns",
        "Your sales team might need to call hundreds or thousands of people to find those who are still interested. AI can make those initial calls, allowing your sales team to concentrate on the people who express interest."
      ],
      [
        "Mass promotional messages",
        "A promotional message can remind someone about your business. A conversation can also help you understand whether that person is interested again and what they're looking for now."
      ]
    ],
    "action": "using AI to revisit eligible previous leads",
    "benefit": "find additional sales opportunities without relying entirely on new advertising campaigns",
    "confirm": "automating those initial conversations could help you generate more opportunities from the database you already have",
    "outcomes": {
      "revenue": "By using AI to revisit your previous leads, your business can find additional sales opportunities without relying entirely on new advertising campaigns."
    }
  },
  "problem-11": {
    "works": "When a previous lead tells you they're interested again, they might still need time before they're ready to buy.\n\nAI can record what the person said, arrange another contact attempt and follow up when appropriate. That allows the business to continue speaking to that person instead of losing the opportunity again.",
    "better": "Every lead you reactivate creates another person your employees need to follow up with. Automation can handle routine follow-up without adding the same amount of work to your employees' schedules.",
    "e": [
      11
    ],
    "c": [],
    "comparisons": [
      [
        "Manual follow-up",
        "Every lead you reactivate creates another person your employees need to follow up with. Automation can handle routine follow-up without adding the same amount of work to your employees' schedules."
      ],
      [
        "Running another reactivation campaign",
        "Another campaign might find more interested people, but it doesn't fix the reason you're losing people after they've already expressed interest. Automated follow-up addresses that part of the process."
      ],
      [
        "Fixed promotional messages",
        "A fixed message might not reflect what the customer told you during their previous conversation. AI can use that information to make the next conversation more relevant."
      ]
    ],
    "action": "automatically following up with leads who become interested again",
    "benefit": "continue working with those opportunities instead of losing them for a second time",
    "confirm": "automating follow-up after reactivation could help you retain more of the opportunities you've already recovered",
    "outcomes": {
      "closes": "By automatically following up with leads who become interested again, your business can continue working with those opportunities instead of losing them for a second time."
    }
  },
  "problem-12": {
    "works": "A customer might book an appointment several days before they're supposed to attend it. During those days, the customer might forget about the appointment or realise they can no longer attend.\n\nAutomation can contact the customer before the appointment. AI can also ask whether they're still planning to attend, answer their questions and help them arrange another time if necessary.",
    "better": "Your employees need to check your calendar, identify the people who need reminders and contact those people individually. Automation allows the appointment time itself to trigger the reminder.",
    "e": [
      12
    ],
    "c": [
      7
    ],
    "comparisons": [
      [
        "Manual reminder calls",
        "Your employees need to check your calendar, identify the people who need reminders and contact those people individually. Automation allows the appointment time itself to trigger the reminder."
      ],
      [
        "Automatic SMS reminders",
        "A text message might be enough to remind someone about their appointment. AI becomes particularly useful when you also need to find out whether that person will attend or needs to change the appointment."
      ],
      [
        "Overbooking appointments",
        "Overbooking means arranging additional appointments because you expect some customers not to attend. Automated confirmation helps you find out which customers are actually planning to attend before their appointments take place."
      ]
    ],
    "action": "reminding customers about their appointments and checking whether they still plan to attend",
    "benefit": "turn more of its existing bookings into attended appointments",
    "confirm": "automating your appointment reminders and confirmations could help you make better use of the appointments you're already booking",
    "outcomes": {
      "closes": "By reminding customers about their appointments and finding out whether they still plan to attend, automation can help you turn more of your existing bookings into attended appointments."
    }
  },
  "problem-15": {
    "works": "When someone can no longer attend an appointment, it doesn't necessarily mean they no longer want to buy from you. They might simply need another time.\n\nAI can check your calendar, offer other available times and arrange another appointment during the same conversation. The customer doesn't need to wait for someone to call them back.",
    "better": "An employee needs to check the calendar and discuss alternative times with the customer. AI can handle those routine steps while the customer is already speaking to the business.",
    "e": [
      8
    ],
    "c": [],
    "comparisons": [
      [
        "Manual rescheduling",
        "An employee needs to check the calendar and discuss alternative times with the customer. AI can handle those routine steps while the customer is already speaking to the business."
      ],
      [
        "Rescheduling links",
        "A rescheduling link requires the customer to arrange another time themselves. AI can help them find another time during the conversation."
      ],
      [
        "Automatic cancellation",
        "Cancelling an appointment makes that time available to someone else, but it doesn't help the original customer arrange another appointment. Conversational AI can ask whether that customer would prefer another time."
      ]
    ],
    "action": "automatically helping customers arrange another time",
    "benefit": "preserve bookings that might otherwise be cancelled completely",
    "confirm": "automating rescheduling could help you retain more of the appointments you've already arranged",
    "outcomes": {
      "closes": "By automatically helping customers arrange another time, your business can preserve bookings that might otherwise be cancelled completely."
    }
  },
  "problem-18": {
    "works": "Many of the questions your customers ask are about information your business already has, such as your prices, services, opening hours and policies.\n\nWith a manual process, customers still need to wait for someone to give them that information.\n\nAI can use the information your business has approved to answer those questions directly. Your employees can remain available for questions that require their knowledge or judgement.",
    "better": "Your employees might answer the same question dozens of times throughout the day. AI can answer those routine questions, allowing employees to concentrate on questions that require their involvement.",
    "e": [
      13,
      9,
      4
    ],
    "c": [
      0,
      6
    ],
    "comparisons": [
      [
        "Manual customer support",
        "Your employees might answer the same question dozens of times throughout the day. AI can answer those routine questions, allowing employees to concentrate on questions that require their involvement."
      ],
      [
        "FAQ pages",
        "An FAQ page requires customers to search for the information themselves. AI allows customers to ask their specific questions and receive answers that address those questions."
      ],
      [
        "Rule-based chatbots",
        "A rule-based chatbot normally follows a fixed list of questions and answers. AI can understand different ways of asking the same question and use approved business information to provide an answer."
      ]
    ],
    "action": "automating answers to routine questions",
    "benefit": "help more customers while keeping employees available for other work",
    "confirm": "using AI to answer routine questions could help your business provide faster customer support",
    "outcomes": {
      "workload": "By automating answers to routine questions, your business can help more customers while keeping employees available for other work."
    }
  },
  "problem-21": {
    "works": "Some customers don't simply want an answer to a question. They want your business to do something, such as change an appointment, update their contact details or submit a service request.\n\nAI can understand what the customer wants and perform supported actions in the business's systems. If the request requires an employee, the AI can collect the relevant information and pass it to that employee.",
    "better": "When employees handle every request, they spend time completing simple tasks alongside more complicated tasks. Automation allows them to spend more time on requests that require their judgement.",
    "e": [
      8,
      13,
      4
    ],
    "c": [
      6
    ],
    "comparisons": [
      [
        "Handling every request manually",
        "When employees handle every request, they spend time completing simple tasks alongside more complicated tasks. Automation allows them to spend more time on requests that require their judgement."
      ],
      [
        "Online request forms",
        "A form collects the customer's request, but an employee may still need to complete it. AI can collect the information and carry out supported tasks during the conversation."
      ],
      [
        "Traditional workflow automation",
        "Traditional automation works well when you already know what action needs to happen. AI adds the ability to understand the customer's request when they explain it in their own words."
      ]
    ],
    "action": "automating routine customer requests",
    "benefit": "complete more tasks while leaving employees available for complicated requests",
    "confirm": "allowing AI to complete routine customer requests could be a more efficient way of managing your employees' workload",
    "outcomes": {
      "workload": "By automating routine customer requests, your business can complete more tasks while leaving your employees available for complicated requests.",
      "expansion": "By automating routine customer requests, your business can complete more tasks while leaving your employees available for complicated requests."
    }
  },
  "problem-24": {
    "works": "Once your employees finish serving a customer, they normally move on to the next one. Asking the previous customer for a review becomes another task they need to remember.\n\nAutomation allows the completion of a purchase or service to trigger a review request at an appropriate time. AI can also ask customers about their experience and collect their feedback.",
    "better": "Your employees need to remember which customers they've served and when to contact those customers. Automation allows the review request to happen without relying on employees to remember it.",
    "e": [
      14
    ],
    "c": [],
    "comparisons": [
      [
        "Manually requesting reviews",
        "Your employees need to remember which customers they've served and when to contact those customers. Automation allows the review request to happen without relying on employees to remember it."
      ],
      [
        "QR codes",
        "A QR code gives customers a way to leave a review, but customers need to notice it and decide to scan it. Automation allows the business to contact customers directly."
      ],
      [
        "Automatic review links",
        "An automatic review link might be sufficient if you simply want to request a review. AI adds the ability to ask customers about their experience, understand their feedback and identify problems that need attention."
      ]
    ],
    "action": "automatically requesting genuine reviews from customers",
    "benefit": "give more buyers an opportunity to share their experiences",
    "confirm": "automating review requests could help you collect customer feedback more consistently without adding another task to your employees' workload",
    "outcomes": {
      "expansion": "By automatically requesting genuine reviews from customers, your business can give more buyers an opportunity to share their experiences and help prospective customers learn about your business."
    }
  },
  "problem-25": {
    "works": "If you don't have a record of your employees' conversations with customers, you may not know what customers asked, what your employees told them or why certain customers didn't buy.\n\nAI can turn recorded conversations into written transcripts. It can identify information from those conversations and compare them against the standards your business has set.\n\nYour business can then review what actually happened during those conversations, subject to recording permissions.",
    "better": "When an employee tells you what happened during a call, you're relying on what that person remembers. A recording and transcript allow you to review what the customer and employee actually said.",
    "e": [
      15,
      6
    ],
    "c": [
      4
    ],
    "comparisons": [
      [
        "Employee reports",
        "When an employee tells you what happened during a call, you're relying on what that person remembers. A recording and transcript allow you to review what the customer and employee actually said."
      ],
      [
        "Call recordings alone",
        "A recording allows you to listen to a conversation. But if you have hundreds of recordings, someone needs to spend time listening to them. AI can turn those conversations into searchable text and identify information that needs your attention."
      ],
      [
        "Manual quality assessment",
        "An employee can only listen to a limited number of calls during their working hours. AI-assisted analysis can help businesses review more conversations, while employees check important findings and investigate mistakes."
      ]
    ],
    "action": "automatically documenting and analysing conversations",
    "benefit": "identify where customers are experiencing problems and where its current process needs improvement",
    "confirm": "automatically recording and analysing conversations could give you a better understanding of what's happening in your business than relying only on employee reports",
    "outcomes": {
      "workload": "By automatically documenting and analysing conversations, AI can help you identify where customers are experiencing problems and where your current process needs improvement."
    }
  },
  "problem-26": {
    "works": "After speaking to a customer, your employees need to remember what the customer said, open your CRM and enter that information into the correct fields.\n\nAI can collect information from the conversation itself, such as the customer's requirements, contact details and agreed next steps, and transfer that information into the CRM.\n\nYour employees don't need to manually enter all of that information again.",
    "better": "Stricter rules can encourage employees to update their records, but employees still need to complete the data entry. Automation can transfer information into the CRM as part of the conversation process.",
    "e": [
      16,
      10
    ],
    "c": [
      5
    ],
    "comparisons": [
      [
        "Enforcing stricter CRM rules",
        "Stricter rules can encourage employees to update their records, but employees still need to complete the data entry. Automation can transfer information into the CRM as part of the conversation process."
      ],
      [
        "Hiring administrative employees",
        "Hiring someone to update your CRM transfers the responsibility to another employee. Automation reduces the amount of information that employees need to enter manually."
      ],
      [
        "Traditional CRM automation",
        "Traditional CRM automation can move information between existing fields. AI can also collect information from what customers say during conversations and turn that information into CRM records."
      ]
    ],
    "action": "automatically transferring customer information into your CRM",
    "benefit": "reduce the amount of time employees spend updating records and help them keep track of customers' next steps",
    "confirm": "collecting information directly from customer conversations could be more efficient than asking employees to manually enter that information afterwards",
    "outcomes": {
      "workload": "By automatically transferring customer information into your CRM, AI can reduce the amount of time employees spend updating records and help them keep track of their customers' next steps."
    }
  },
  "problem-28": {
    "works": "Your employees only have a certain number of working hours each day. Every hour they spend answering routine questions, following up with leads or arranging appointments is an hour they can't spend doing something else.\n\nAI automation allows your business to separate tasks that require an employee from tasks that an automated system can perform.\n\nYour employees can spend more of their working hours on tasks that require their skills.",
    "better": "When you hire more employees, you increase the number of people available to complete the work. But you also increase your salary, training and management costs.\n\nAutomation addresses the problem differently. Instead of increasing the number of people performing repetitive work, it reduces the amount of repetitive work people need to perform.",
    "e": [
      13,
      3,
      0,
      5
    ],
    "c": [
      0,
      1
    ],
    "comparisons": [
      [
        "Hiring more employees",
        "When you hire more employees, you increase the number of people available to complete the work. But you also increase your salary, training and management costs.\n\nAutomation addresses the problem differently. Instead of increasing the number of people performing repetitive work, it reduces the amount of repetitive work people need to perform."
      ],
      [
        "Outsourcing work",
        "Outsourcing moves work from your employees to someone else's employees. Automation can reduce the amount of time any employee needs to spend performing that work."
      ],
      [
        "Employee productivity tools",
        "A productivity tool helps your employees organise their tasks. AI automation can actually complete some of those tasks."
      ],
      [
        "Increasing employees' working hours",
        "Asking employees to work longer gives them more time to complete their tasks. Automation can reduce the number of tasks they need to complete in the first place."
      ]
    ],
    "action": "automating some of the repetitive tasks your employees currently perform",
    "benefit": "give your employees more time to complete the tasks that require their involvement",
    "confirm": "reducing the amount of repetitive work your employees need to perform could be a more effective approach than continually hiring more employees",
    "outcomes": {
      "workload": "By using AI to complete some of the repetitive tasks your employees currently perform, your business can give them more time to focus on tasks that require their involvement."
    }
  },
  "problem-29": {
    "works": "Some of the concerns customers raise require a salesperson to understand their individual circumstances. But other concerns relate to questions your business has already answered many times.\n\nAI can identify those common concerns and use information your business has approved to address them. If the customer needs a more detailed explanation, the AI can involve an employee.",
    "better": "Two employees might give customers different answers to the same question. AI can use the same approved business information when different customers raise similar concerns.",
    "e": [
      17
    ],
    "c": [],
    "comparisons": [
      [
        "Relying entirely on individual employees",
        "Two employees might give customers different answers to the same question. AI can use the same approved business information when different customers raise similar concerns."
      ],
      [
        "Employee training alone",
        "Training helps employees learn how to respond to customer concerns. AI allows the business to make those approved explanations available during routine conversations without requiring an employee to deliver every explanation."
      ],
      [
        "Fixed scripts",
        "A fixed script assumes that the customer will raise a concern in a certain way. AI can recognise different ways of expressing that concern and respond to what the customer is actually asking."
      ]
    ],
    "action": "allowing AI to address routine concerns and involve employees when customers need more help",
    "benefit": "give more potential customers the information they need to make a decision",
    "confirm": "automating responses to common concerns could help your business provide more consistent information while keeping your employees available for complicated sales conversations",
    "outcomes": {
      "closes": "By allowing AI to address routine concerns and involve employees when customers need more help, your business can give more potential customers the information they need to make a decision."
    }
  },
  "problem-30": {
    "works": "If a customer calls your business and speaks a language your available employees don't understand, your employees might not be able to help that person.\n\nMultilingual AI can recognise what the customer says and respond in a supported language. The business doesn't necessarily need to find another employee who speaks that language before it can help the customer.",
    "better": "If you want to serve customers in more languages, you might need to hire employees who speak those languages. Multilingual AI allows your business to handle routine conversations in several supported languages without necessarily hiring a separate employee for each language.",
    "e": [
      15
    ],
    "c": [],
    "comparisons": [
      [
        "Hiring employees for different languages",
        "If you want to serve customers in more languages, you might need to hire employees who speak those languages. Multilingual AI allows your business to handle routine conversations in several supported languages without necessarily hiring a separate employee for each language."
      ],
      [
        "Using interpreters",
        "An interpreter can help your employee communicate with a customer, but you may need to arrange that additional assistance. Multilingual AI can communicate directly with customers in supported languages."
      ],
      [
        "Language-specific phone menus",
        "A phone menu offers customers a fixed list of options in a particular language. AI can allow customers to explain their specific requirements in their preferred supported language."
      ]
    ],
    "action": "using multilingual AI to communicate with customers in additional supported languages",
    "benefit": "help people its existing employees might otherwise struggle to assist",
    "confirm": "multilingual AI could help your business serve a wider range of customers without necessarily hiring additional employees for every language",
    "outcomes": {
      "expansion": "By using multilingual AI to communicate with customers in additional supported languages, your business can help people that your existing employees might otherwise struggle to assist."
    }
  }
};
export const evidence:Evidence[]=[
  {
    "name": "Actual client call-handling results",
    "type": "Reported client results",
    "script": "According to Precision Talks' 2026 case studies, four country clubs used AI voice automation to handle over 200,000 incoming calls with an approximately 100% pickup rate, during the day and at night.",
    "source": "Precision Talks Case Studies — page 4",
    "note": "Company-reported operational data."
  },
  {
    "name": "MIT / InsideSales — Lead Response Management Study",
    "type": "Research · 2007",
    "script": "In 2007, James Oldroyd from MIT and InsideSales studied over 15,000 leads and 100,000 call attempts across six businesses.\n\nThey found that businesses calling a new lead within five minutes rather than waiting 30 minutes had 100 times the odds of reaching that lead and 21 times the odds of qualifying them.\n\nSo even if your employees eventually call your leads, the time they take to make those calls can affect how many leads enter your sales process. That's one of the main reasons why automating the initial call makes sense.",
    "source": "Lead Response Management Study, 2007 · Also cited on page 5 of the Precision Talks Sales Brochure",
    "note": "The study measured contact and qualification odds, not closed sales or AI performance.",
    "url": "https://www.mortech.com/hubfs/docs/mit_study.pdf",
    "stats": [
      [
        "100×",
        "Contact odds"
      ],
      [
        "21×",
        "Qualification odds"
      ]
    ]
  },
  {
    "name": "AI compared with human representatives",
    "type": "Reported client comparison",
    "script": "In Precision Talks' 2026 Tite Home Solar case study, an AI voice system contacted new leads within 30 seconds and booked approximately 40% of those leads. The case study reports that the AI outperformed the business's human sales representatives.",
    "source": "Precision Talks Case Studies — pages 14–17",
    "note": "Company-reported comparison. Detailed comparative performance figures are not supplied."
  },
  {
    "name": "High-volume call handling",
    "type": "Reported client results",
    "script": "According to Precision Talks' 2026 TruePremier Financial Network case study, a debt consolidation business used two AI voice agents to handle over 33,000 incoming and outgoing calls a day. This demonstrates the volume of conversations AI voice automation can handle.",
    "source": "Precision Talks Case Studies — pages 10–13",
    "note": "Company-reported call volumes."
  },
  {
    "name": "Brickhouse Properties call demonstration",
    "type": "Call demonstration",
    "script": "In the Brickhouse Properties call demonstration in Precision Talks' sales brochure, an AI asked a property investor about his goals, budget and preferred areas, answered his questions and booked a video consultation. The appointment details were sent on WhatsApp.",
    "source": "Precision Talks Sales Brochure — page 2",
    "note": "A demonstration, not a measured customer outcome."
  },
  {
    "name": "AI can transfer calls to employees",
    "type": "Reported client results",
    "script": "In Precision Talks' country club case study, an AI voice system handled 52,884 calls at one location. Around 78% of those calls were warm transfers to employees. That demonstrates how AI can work alongside your existing staff instead of replacing every customer conversation.",
    "source": "Precision Talks Case Studies — page 8",
    "note": "78% is the proportion of calls transferred, not the success rate of transfer attempts."
  },
  {
    "name": "AI can produce measurable call records",
    "type": "Reported client results",
    "script": "In Precision Talks' country club case study, the business collected information from 52,884 calls. It could review reported call outcomes, transfers to employees, average call length and detected negative sentiment.",
    "source": "New Precision Talks Sales Deck — page 13",
    "note": "Measured call records do not establish that every automated quality score is accurate."
  },
  {
    "name": "AI receptionist experiment",
    "type": "External provider experiment",
    "script": "CloudTalk tested an AI receptionist on its incoming business calls and reported that the system answered 100% of the calls it received during the experiment. This shows that businesses can use AI to answer calls that might otherwise go to voicemail.",
    "source": "CloudTalk — How AI Voice Agents Transform Sales, Support, and Engagement",
    "note": "Provider-reported results, not an independent controlled study.",
    "url": "https://www.cloudtalk.io/research-and-reports/ai-voice-agents/"
  },
  {
    "name": "Google Duplex",
    "type": "Technology demonstration · 2018",
    "script": "In May 2018, Google published a demonstration of its Duplex AI technology. The AI called businesses, discussed available appointment times and arranged bookings through telephone conversations. That shows that AI can do more than answer questions. It can also complete a booking through a conversation.",
    "source": "Google — Duplex demonstration, May 2018",
    "note": "Demonstration of scheduling capability, not a measured booking or rescheduling improvement.",
    "url": "https://research.google/blog/google-duplex-an-ai-system-for-accomplishing-real-world-tasks-over-the-phone/"
  },
  {
    "name": "Voice AI in call centre customer service",
    "type": "Academic research · 2023",
    "script": "A 2023 study published in Production and Operations Management examined a large telecommunications company that introduced voice AI in place of traditional phone menus. The researchers studied call length, requests for human assistance and customer complaints.",
    "source": "Voice-based AI in call center customer service: A natural field experiment",
    "note": "The study also found that speech recognition failures could increase complaints and requests for human help. It does not measure transfer success directly.",
    "url": "https://doi.org/10.1111/poms.13953"
  },
  {
    "name": "Automated lead qualification experiment",
    "type": "External provider experiment",
    "script": "CloudTalk published a field experiment in which it used AI to call thousands of leads its sales team had not contacted. The company reported reaching 916 people and identifying more than 70 sales-qualified opportunities.",
    "source": "CloudTalk — How AI Voice Agents Transform Sales, Support, and Engagement",
    "note": "Provider-reported results from untouched leads. Not a measured comparison of reactivation of previously contacted leads or CRM accuracy.",
    "url": "https://www.cloudtalk.io/research-and-reports/ai-voice-agents/"
  },
  {
    "name": "Conversational follow-up experiment",
    "type": "External provider experiment",
    "script": "CloudTalk tested AI voice follow-up around a webinar. The company reported a 12% action rate from its voice campaign, while its standard email follow-up received no replies. That shows how an actual conversation can encourage people to respond.",
    "source": "CloudTalk — How AI Voice Agents Transform Sales, Support, and Engagement",
    "note": "The two measures are different. This is not a universal improvement over email or direct evidence for following up with reactivated leads.",
    "url": "https://www.cloudtalk.io/research-and-reports/ai-voice-agents/"
  },
  {
    "name": "Automated appointment reminders",
    "type": "Randomized study · 2018",
    "script": "In 2018, the American Journal of Managed Care published a study involving 54,066 patients. The researchers compared patients who received one automated appointment reminder with patients who received two.\n\nAround 4.4% of patients who received two reminders missed their appointments, compared with 5.8% and 5.3% in the groups that received only one reminder. That shows that automated reminders can help reduce missed appointments.",
    "source": "Optimizing Number and Timing of Appointment Reminders: A Randomized Trial",
    "note": "Conventional automated voice and text reminders in healthcare; not a comparison of conversational AI with SMS.",
    "url": "https://pubmed.ncbi.nlm.nih.gov/30130032/",
    "stats": [
      [
        "54,066",
        "Patients studied"
      ],
      [
        "4.4%",
        "Missed visits with two reminders"
      ]
    ]
  },
  {
    "name": "Stanford and MIT — Generative AI at Work",
    "type": "Academic research · 2025",
    "script": "In the 2025 Generative AI at Work study, researchers examined the performance of more than 5,000 customer support employees. Employees using AI assistance resolved 15% more customer issues per hour on average.\n\nSo there's measured evidence that AI can help employees complete more work within the same number of working hours.",
    "source": "Quarterly Journal of Economics — Generative AI at Work",
    "note": "The study measured AI-assisted employees, not autonomous voice agents.",
    "url": "https://doi.org/10.1093/qje/qjae044",
    "stats": [
      [
        "5,172",
        "Employees studied"
      ],
      [
        "+15%",
        "Issues resolved per hour"
      ]
    ]
  },
  {
    "name": "Timing of review reminders",
    "type": "Academic research",
    "script": "Research published in the Journal of Marketing examined when businesses should send customers review reminders. The researchers found that sending reminders later could encourage more customers to leave reviews, while asking too soon could discourage them. Automation allows businesses to control when those reminders are sent.",
    "source": "Journal of Marketing — review reminder timing",
    "note": "Supports properly timed review requests, not the superiority of AI voice review requests.",
    "url": "https://doi.org/10.1177/00222429221143329"
  },
  {
    "name": "SeamlessM4T multilingual speech technology",
    "type": "Academic research · 2025",
    "script": "In January 2025, Nature published research into an AI system called SeamlessM4T. The researchers demonstrated automatic speech recognition in 96 languages and speech translation from 101 languages into 36 spoken languages. This shows how AI can turn speech into written information and help people who speak different languages communicate.",
    "source": "Nature — Joint speech and text machine translation for up to 100 languages",
    "note": "Evidence of language capability, not proof that every voice agent supports these languages or that every transcript or quality score is accurate.",
    "url": "https://www.nature.com/articles/s41586-024-08359-z"
  },
  {
    "name": "AI-assisted conversation documentation",
    "type": "Academic research · 2025",
    "script": "In 2025, JAMA Network Open published a study involving clinicians who used AI to prepare records from patient conversations. The study reported that the clinicians spent less time on electronic records after introducing the technology.",
    "source": "Evaluation of an Ambient Artificial Intelligence Documentation Platform for Clinicians",
    "note": "Supports reducing manual documentation time; not a measurement of sales CRM accuracy.",
    "url": "https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2833433"
  },
  {
    "name": "Emotion vs. information",
    "type": "Academic research",
    "script": "A study titled Emotion vs. Information, published in Decision Support Systems, compared AI-powered calls with human calls. The researchers found that AI's informational support could help customer interest, while gaps in empathy could work against it. That helps explain why businesses can use AI for routine informational concerns and retain employees for conversations that require empathy and judgement.",
    "source": "Emotion vs. information: Understanding the effect of AI-powered call systems on potential customer decision from a field experiment",
    "note": "Supports a hybrid approach, not a claim that AI is better at every sales objection.",
    "url": "https://www.sciencedirect.com/science/article/abs/pii/S0167923625001800"
  },
  {
    "name": "Payment reminder research",
    "type": "Field experiment · 2019",
    "script": "In 2019, Management Science published a study called Prosocial Compliance in P2P Lending. The researchers tested payment reminder messages on a lending website. They found that certain reminder messages increased the likelihood that borrowers would repay their loans.",
    "source": "Prosocial Compliance in P2P Lending: A Natural Field Experiment",
    "note": "Evidence for payment reminders generally, not a direct test of AI voice invoice collection.",
    "url": "https://doi.org/10.1287/MNSC.2018.3216"
  }
];
export const cases:MethodCase[]=[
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
    "challenge": "Four country clubs received calls throughout the day. Their employees were busy serving members while also having to answer incoming calls.",
    "solution": "The businesses adopted AI voice automation to answer calls, help callers with enquiries and transfer calls to employees when necessary.",
    "results": "According to Precision Talks' 2026 client case studies, the four clubs handled over 200,000 incoming calls with an approximately 100% pickup rate.",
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
    "challenge": "A debt consolidation business was receiving more leads and incoming calls than its existing team could handle.",
    "solution": "The business adopted AI voice automation to contact new leads from advertising campaigns and answer incoming calls.",
    "results": "According to Precision Talks' 2026 TruePremier case study, two AI voice agents handled over 18,000 outbound calls and 15,000 inbound calls every day. The business reported an additional $500,000 in revenue in one month.",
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
    "challenge": "A solar business was receiving around 472 leads a month. Its sales representatives couldn't contact every new lead within seconds.",
    "solution": "The business adopted AI voice automation to call new leads within 30 seconds. It also automated subsequent follow-up through its CRM.",
    "results": "According to Precision Talks' 2026 Tite Home Solar case study, the system booked approximately 40% of those leads. Around 13% of those bookings turned into sales, and the business reported more than $250,000 in additional revenue.",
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
    "challenge": "A roofing business wanted to turn more of its advertising leads into booked inspections and closed jobs.",
    "solution": "The business used AI voice automation to contact leads, answer their questions and book roof inspections alongside its advertising campaigns.",
    "results": "According to Precision Talks' Superior Roofing case study, the business generated 342 leads, booked 72 inspections and closed 48 jobs within 30 days, generating more than $372,000 in total revenue.",
    "source": "Precision Talks Case Studies — pages 18–20"
  },
  {
    "name": "Country club — call reporting",
    "industry": "Golf & hospitality · Call reporting",
    "stats": [
      [
        "52,884",
        "Calls handled"
      ],
      [
        "78%",
        "Warm transfers to staff"
      ]
    ],
    "challenge": "A business needed to see what happened during its incoming calls.",
    "solution": "The country club used AI voice automation and collected call outcomes and other operational measurements.",
    "results": "According to Precision Talks' case study, the business collected information from 52,884 calls, including transfers, call lengths and detected negative sentiment.",
    "source": "New Precision Talks Sales Deck — page 13"
  },
  {
    "name": "CloudTalk — automated lead qualification",
    "industry": "External provider experiment · Lead qualification",
    "stats": [
      [
        "916",
        "People reached"
      ],
      [
        "70+",
        "Sales-qualified opportunities"
      ]
    ],
    "challenge": "A business had more leads than its sales team could contact.",
    "solution": "CloudTalk used AI voice calls to ask qualification questions and identify suitable opportunities for staff to follow up with.",
    "results": "CloudTalk's published experiment reported more than 70 sales-qualified opportunities. It did not publish a controlled comparison of CRM error rates.",
    "source": "CloudTalk — published field experiments",
    "url": "https://www.cloudtalk.io/research-and-reports/ai-voice-agents/"
  },
  {
    "name": "Brickhouse Properties — call demonstration",
    "industry": "Real estate · Demonstration, not measured client results",
    "stats": [],
    "challenge": "A property investor wanted information about buying additional properties in Dubai and Abu Dhabi.",
    "solution": "In the Brickhouse Properties call demonstration included in Precision Talks' sales materials, an AI voice agent asked the investor about his investment goals, budget and preferred locations and answered his questions about property prices and running costs.",
    "results": "The demonstration shows the AI booking a video consultation and sending the appointment details through WhatsApp. It demonstrates qualification, answering questions and completing a supported task; it does not measure additional sales.",
    "source": "Precision Talks Sales Brochure — page 2"
  },
  {
    "name": "Automated appointment reminders — healthcare study",
    "industry": "Healthcare · Conventional automation, not AI voice",
    "stats": [
      [
        "54,066",
        "Patients studied"
      ],
      [
        "4.4%",
        "Missed appointments with two reminders"
      ]
    ],
    "challenge": "Patients sometimes missed their scheduled appointments.",
    "solution": "The study published in the American Journal of Managed Care in 2018 compared automated appointment reminder schedules using telephone calls and text messages.",
    "results": "The researchers reported that 4.4% of patients who received two reminders missed their appointments, compared with 5.8% and 5.3% in the groups receiving one reminder. This demonstrates the value of automated reminders, not that conversational AI is better than SMS.",
    "source": "Optimizing Number and Timing of Appointment Reminders: A Randomized Trial",
    "url": "https://pubmed.ncbi.nlm.nih.gov/30130032/"
  },
  {
    "name": "Country club — call transfers",
    "industry": "Golf & hospitality · Inbound",
    "stats": [
      [
        "52,884",
        "Calls handled"
      ],
      [
        "78%",
        "Warm transfers to staff"
      ]
    ],
    "challenge": "Customers called the business with enquiries that sometimes required staff assistance.",
    "solution": "The country club used AI voice automation to handle incoming conversations and transfer calls to employees when appropriate.",
    "results": "According to Precision Talks' country club case study, the system handled 52,884 calls at one location and 78% were warm transfers to staff. This is the proportion of calls transferred, not a successful-transfer rate.",
    "source": "Precision Talks Case Studies — page 8"
  }
];
export const paymentMethod={
  "works": "Your business already knows when its invoices are due and which customers haven't paid. But your employees still need to check that information and contact those customers.\n\nAutomation allows the payment due date or outstanding balance to trigger a reminder. AI can also speak to customers, establish why they haven't paid and refer complicated cases to an employee.",
  "comparisons": [
    [
      "Manual payment follow-up",
      "An employee needs to check each outstanding invoice and contact the customer individually. Automation allows routine reminders to happen without requiring an employee to check every invoice."
    ],
    [
      "Automatic payment messages",
      "A payment message tells the customer that a payment is due. AI can also ask why the customer hasn't paid, answer supported questions and identify cases that require an employee."
    ]
  ],
  "e": 18,
  "outcome": "By automating routine payment reminders and follow-ups, your business can contact customers about outstanding invoices more consistently and potentially collect more of the cash it's owed.",
  "confirm": "automating routine payment follow-up could help you collect outstanding payments without requiring your employees to contact every customer manually"
};
