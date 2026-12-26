import type * as tr from './portfolio.tr';
import { codeLayers as layersTr } from './portfolio.tr';

/** İngilizce içerik. Alanlar Türkçe dosyayla aynı olmak zorunda, eksik kalırsa derlenmez. Kod örnekleri ortaktır. */
const layerText: Record<tr.CodeLayer['id'], Pick<tr.CodeLayer, 'title' | 'text' | 'outputTitle'>> = {
  angular: {
    title: 'The Screen That Asks for the List',
    text: 'Changing the page requests a new list. If the previous request is still running, switchMap cancels it.',
    outputTitle: 'On screen',
  },
  dotnet: {
    title: 'The API That Takes the Request',
    text: 'A Carter module defines the route. MediatR passes the request to its query, so no business rules stay in the API layer.',
    outputTitle: 'Response',
  },
  efcore: {
    title: 'The Query That Picks the Data',
    text: 'Sorts active orders from newest to oldest. It fetches only the requested page and the fields the screen needs.',
    outputTitle: 'Translation',
  },
  sql: {
    title: 'The SQL That Runs in the Database',
    text: 'What the LINQ query becomes in SQL Server. Paging happens in the database, so the whole table is never loaded into memory.',
    outputTitle: 'Result',
  },
};
export const codeLayers: typeof tr.codeLayers = layersTr.map((layer) => ({ ...layer, ...layerText[layer.id] }));

export const job: typeof tr.job = {
  company: 'SoSmart Teknoloji',
  role: 'Software Developer',
  period: 'July 2025 – Present',
  work: [
    { title: 'Hospital Information System', text: 'I developed clinical and administrative modules and wrote the backend of the ones I owned, from the database to the API.', tech: 'C#, ASP.NET Core, SQL Server, CQRS, SignalR' },
    { title: 'API Gateway', text: 'I designed and built the gateway that gives access to internal AI services. It runs in production.', tech: '.NET 10, YARP, JWT' },
    { title: 'Web Interface', text: 'I started by building enterprise interfaces, and now work across the frontend, backend and database.', tech: 'Angular, TypeScript, PrimeNG, RxJS' },
  ],
};

export const platform: typeof tr.platform = {
  title: 'Web Management Platform',
  summary: 'My personal project that brings modules such as inventory, requests, purchasing, equipment tracking, nuclear medicine and staff together in one place. It is still in development.',
  tech: 'Angular 22, TypeScript 6, PrimeNG 22, Tailwind CSS 4',
  modules: [
    { id: 'purchase', name: 'Stock and Purchasing', text: 'An item that runs low moves through one chain, from the alert to the delivery.' },
    { id: 'request', name: 'Requests and Approval', text: 'Departments request supplies from the depot. No approval step can be skipped, and a partly delivered request stays open.' },
    { id: 'device', name: 'Equipment Tracking', text: 'Every device has a calibration period. The ones that are due soon or overdue stand out.' },
    { id: 'nuclear', name: 'Nuclear Medicine', text: 'Radioactive material decays even on the shelf, so stock is calculated by the hour.' },
    { id: 'access', name: 'Roles and Permissions', text: 'The menu a user sees is built from the permissions of their role.' },
  ],
  parts: [
    { name: 'Shared Components', color: 'var(--ui)', text: 'I built custom tables, tabs and date pickers for reuse across screens.' },
    { name: 'Data Management', color: 'var(--api)', text: 'I managed shared state with NgRx Signals and made it possible to switch between mock data and the REST API by configuration.' },
    { name: 'Backend and Database', color: 'var(--db)', text: 'I contributed to the inventory business rules and integration tests in .NET and helped set up the SQL Server database.' },
  ],
};

export const internships: typeof tr.internships = [
  { place: 'MIA Teknoloji', detail: 'Web development, .NET and Angular', period: 'June – September 2024' },
  { place: 'MIA Teknoloji', detail: 'Mobile development, Flutter and Dart', period: 'July – August 2023' },
  { place: 'InterPacs', detail: 'Web development, .NET', period: 'October 2022 – February 2023' },
];

export const education: typeof tr.education = [
  { place: 'Altınbaş University', detail: 'BSc in Computer Engineering', period: '2021 – 2025' },
];

export const skills: typeof tr.skills = [
  { name: 'Backend', color: 'var(--api)', items: 'C#, .NET 8/10, ASP.NET Core, Minimal APIs, Carter, CQRS, MediatR, FluentValidation' },
  { name: 'Data Access', color: 'var(--db)', items: 'EF Core, LINQ, SQL Server, T-SQL, Repository Pattern' },
  { name: 'Integration', color: 'var(--api)', items: 'REST, SOAP/WCF, SignalR, YARP, JWT, SSE' },
  { name: 'Frontend', color: 'var(--ui)', items: 'Angular, TypeScript, RxJS, PrimeNG' },
  { name: 'Tools', color: 'var(--mute)', items: 'Git, Azure DevOps Boards and Repos, Postman, Claude Code, Codex, Antigravity' },
];
