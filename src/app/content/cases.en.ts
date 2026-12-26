import type { CaseStudy } from './cases.tr';

export const casesIntro =
  'I describe an error I met in an external service integration, how I handle requests in an API gateway, how I reworked list queries and how I send notifications to screens with SignalR. The sample data and scenarios are representative.';

export const cases: CaseStudy[] = [
  {
    id: 'token',
    title: 'Why does a token that has not expired return 401?',
    summary: 'In an external service integration I saw that a token can be rejected before it expires. I explain how a second client signing in to the same account can affect the first session.',
    blocks: [
      {
        title: 'Where the Problem Came From',
        text: [
          'Applications usually keep a token in a cache and use it until it expires. The service can still return 401 before that time.',
          'Some services allow only one active token per account. When another client signs in with the same account, the earlier token stops working, but the expiry time in the cache stays the same.',
        ],
      },
      {
        title: 'What I Changed',
        text: ['I built a flow that renews the token after an authorization error and sends the request once more. If the second attempt also fails, the flow stops. The application can keep using its cache and still try again when a token has been invalidated.'],
      },
      {
        title: 'The Limit of the Solution',
        text: ['This approach is not enough on its own when clients share an account, because a new token for one can invalidate the other. How to coordinate renewals, especially for concurrent requests, is a separate design decision.'],
      },
    ],
    scenario: {
      head: ['Step', 'Client A', 'Client B'],
      rows: [
        ['A signs in', '+First token valid', 'Not signed in yet'],
        ['B signs in with the same account', '-First token invalid', '+Second token valid'],
        ['A sends a request with the old token', '-Gets 401', '+Second token valid'],
        ['A gets a new token', '+Third token valid', '-Second token invalid'],
      ],
    },
    tech: 'C#, HttpClientFactory, DelegatingHandler, JWT',
  },
  {
    id: 'quota',
    title: 'Should a busy server use up the user’s quota?',
    summary: 'In an API gateway, the concurrency limit and the user quota can affect each other. I explain why a call rejected for lack of capacity should not use up the user’s per-minute quota.',
    blocks: [
      {
        title: 'Problem',
        text: ['AI responses can take a long time and arrive in pieces. Even when a user still has requests left for that minute, there may be no capacity to process a new one.'],
      },
      {
        title: 'The Design Decision',
        text: ['In a case like this I prefer to check the concurrency limit first. If there is no capacity, the request is rejected before it reaches the user quota. If there is, the other limits are evaluated. The response is streamed to the client without waiting for all of it to be ready.'],
      },
      {
        title: 'What I Took From It',
        text: ['The order of the limits changes what the user sees. In this example the HTTP status code alone does not tell you how a rejected call affected the quota. You also need to know which check stopped the request.'],
      },
    ],
    scenario: {
      intro: 'A user can send five requests per minute. The service can process two requests at the same time. The user has started two requests and both are still running, so three are left.',
      head: ['Event', 'Result', 'Requests left'],
      rows: [
        ['A third request arrives while two are running', '-No capacity, 429', '3'],
        ['The first request finishes', 'A slot opens', '3'],
        ['The user tries again', '+The request is accepted', '2'],
      ],
    },
    tech: 'C#, ASP.NET Core, YARP, SSE',
  },
  {
    id: 'lists',
    title: 'Four matches, so why does only one show up?',
    summary: 'Enterprise lists show data from different tables on the same screen. In the services I built, I matched the filters to the fields users see and applied paging in the database.',
    blocks: [
      {
        title: 'Problem',
        text: ['Think of an order screen. The user sees the customer’s name in the table, but the order record holds the customer’s ID. To search by customer name, the filter has to take this relation into account.'],
      },
      {
        title: 'How I Solved It',
        text: [
          'First I limited the query to the records the user can access. Then I projected it to a screen model that includes the related fields, and applied filtering and sorting to that model. The default sort is used only when the user has not chosen one.',
          'I did the grouping and filtering in the database instead of in memory. Some fields that are calculated only for display are filled in after the records of the page have been fetched.',
        ],
      },
      {
        title: 'The Technical Limit',
        text: ['A field that is calculated after the page arrives cannot be used to sort the whole list correctly. When that is needed, the query has to be reworked so that the calculation happens before paging.'],
      },
    ],
    scenario: {
      intro: 'An order list shows six records per page. The four orders of the customer we are looking for are spread over four different pages of the unfiltered list. What should the user see when they search from the first page?',
      head: ['Order of operations', 'Result shown'],
      rows: [
        ['Take the first six records, then search', '-The only match on the first page'],
        ['Search all permitted records, then page', '+All four matches'],
      ],
    },
    tech: 'C#, EF Core, LINQ, SQL Server',
  },
  {
    id: 'live',
    title: 'How does an open screen update when an order ships?',
    summary: 'When one user updates a record, how can others who are viewing it see the change without refreshing the page? I use a representative order flow to explain the role of the SignalR hubs I built for this.',
    blocks: [
      {
        title: 'Problem',
        text: ['A warehouse worker marks an order as “Shipped”. The support team opened the same order a few minutes ago. When a customer calls, the support screen still says “Preparing”. The order also stays in the list that shows only orders being prepared.'],
      },
      {
        title: 'My Contribution',
        text: ['I built SignalR hubs in ASP.NET Core for real-time communication. They let the server notify connected clients when something changes. The example here shows how an Angular screen can use that notification.'],
      },
      {
        title: 'Why is changing the status label not enough?',
        text: ['When the status changes, so does the number of records that match the filter. Removing the row from the screen can leave a gap at the end of the page. In this example I prefer to update the open order right away and query the list again with the same filter and sort order. It costs one more API call. In return, the rows and the total count come from the same query.'],
      },
      {
        title: 'What if the connection drops?',
        text: ['The support screen can miss an update while it is offline. In this scenario, I fetch the open order and the filtered list from the API again once the connection is back. The screen returns to the current state even if it never received the last notification.'],
      },
    ],
    scenario: {
      head: ['Step', 'Warehouse screen', 'Support screen'],
      rows: [
        ['Two users open the same order', 'Preparing', 'Preparing'],
        ['The worker ships the order', 'The API saves the new status', '-The previous status is shown'],
        ['The server announces the change through SignalR', 'Shipped', '+The open order becomes “Shipped”'],
        ['The screen queries the list again with the active filter', 'Shipped', '+The order leaves the “Preparing” list'],
      ],
    },
    tech: 'C#, ASP.NET Core SignalR, Angular, TypeScript',
  },
];
