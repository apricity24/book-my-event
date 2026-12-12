# Test report

Generated on 2026-12-12T13:03Z by running `npx vitest run --coverage` in each workspace
(Node v24.16.0, Vitest 5). Output below is verbatim except for ANSI colours.

## Server
      Coverage enabled with v8
 Test Files  6 passed (6)
      Tests  109 passed (109)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.02 |    80.95 |   99.04 |   97.02 |                   
 src/config        |       0 |        0 |       0 |       0 |                   
  env.ts           |       0 |        0 |       0 |       0 | 12-16             
 src/middleware    |      90 |    83.33 |     100 |    92.3 |                   
  auth.ts          |   94.73 |     87.5 |     100 |     100 | 34                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 21-22             
 src/repositories  |     100 |    96.66 |     100 |     100 |                   
  ...Repository.ts |     100 |    95.83 |     100 |     100 | 119               
 src/services      |   97.82 |     92.3 |     100 |   97.53 |                   
  ...ingService.ts |     100 |       95 |     100 |     100 | 59                
  eventService.ts  |   95.23 |     87.5 |     100 |   94.44 | 101,117           
 src/validation    |   96.87 |    66.66 |     100 |   96.77 |                   
  eventSchemas.ts  |   94.73 |       25 |     100 |   94.73 | 50                
  validate.ts      |     100 |     87.5 |     100 |     100 | 14                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.02% ( 326/336 )
Branches     : 80.95% ( 102/126 )
Functions    : 99.04% ( 104/105 )
Lines        : 97.02% ( 294/303 )
================================================================================

## Client
      Coverage enabled with v8
 Test Files  13 passed (13)
      Tests  74 passed (74)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   77.92 |    74.69 |   73.49 |   80.03 |                   
 api               |   37.87 |     2.94 |   13.79 |   47.16 |                   
  auth.ts          |   42.85 |      100 |       0 |      60 | 5,8               
  bookings.ts      |   33.33 |      100 |       0 |   42.85 | 5-6,10,13         
  client.ts        |    37.5 |     2.94 |      50 |   42.85 | 6,32-70           
  events.ts        |   35.29 |      100 |       0 |      50 | 5,8,11,14,19-20   
 components/events |     100 |    88.88 |     100 |     100 |                   
  EventCover.tsx   |     100 |    88.88 |     100 |     100 | 29                
 components/layout |     100 |       85 |     100 |     100 |                   
  AccountMenu.tsx  |     100 |    91.66 |     100 |     100 | 33                
  Logo.tsx         |     100 |    66.66 |     100 |     100 | 9-14              
 components/ui     |   84.51 |    83.18 |   87.71 |   87.21 |                   
  Modal.tsx        |    87.5 |    33.33 |      75 |   93.33 | 20                
  ...wordField.tsx |     100 |    96.96 |     100 |     100 | 51                
  SeatMeter.tsx    |     100 |       75 |     100 |     100 | 8,21              
  SortSelect.tsx   |   71.92 |    68.75 |   92.85 |   71.15 | 50-54,62-72,83-84 
  Toast.tsx        |   76.19 |       50 |   63.63 |     100 | 52-75             
  feedback.tsx     |   85.71 |     87.5 |      80 |   83.33 | 6                 
 context           |   75.86 |       50 |   72.72 |   76.92 |                   
  AuthContext.tsx  |   75.86 |       50 |   72.72 |   76.92 | 32-34,40-44       
 features/admin    |   58.62 |    67.12 |   53.84 |   57.97 |                   
  ...eatsModal.tsx |       0 |        0 |       0 |       0 | 13-48             
  ...FormModal.tsx |   71.42 |    74.24 |   66.66 |   71.11 | 59,80,84-105      
  hooks.ts         |   73.33 |      100 |      60 |     100 |                   
 features/bookings |   73.91 |    90.47 |      60 |   72.72 |                   
  BookingRow.tsx   |    90.9 |    90.47 |      75 |      90 | 92                
  hooks.ts         |   58.33 |      100 |      50 |   58.33 | 11-16             
 features/events   |   61.11 |    81.48 |   43.75 |   61.11 |                   
  ...ketsModal.tsx |       0 |        0 |       0 |       0 | 11-26             
  BookingPanel.tsx |    90.9 |    83.33 |      75 |    90.9 | 55                
  EventCard.tsx    |      75 |    88.88 |   33.33 |      75 | 82-91             
  hooks.ts         |   66.66 |      100 |      50 |   66.66 | 9,20-22           
 lib               |   80.28 |    87.87 |   84.61 |   79.03 |                   
  calendar.ts      |      55 |       50 |      80 |      55 | 52-60             
  errors.ts        |     100 |    66.66 |     100 |     100 | 4-9               
  format.ts        |   84.84 |      100 |   78.57 |   84.61 | 36,58-60          
 pages             |   93.23 |    85.18 |   95.12 |   94.91 |                   
  AdminPage.tsx    |   96.96 |    88.88 |   94.73 |   96.66 | 122               
  BookingsPage.tsx |   92.59 |    85.71 |   91.66 |   95.83 | 87                
  RegisterPage.tsx |   85.36 |    68.75 |     100 |   88.88 | 48,52-55          
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 77.92% ( 533/684 )
Branches     : 74.69% ( 310/415 )
Functions    : 73.49% ( 183/249 )
Lines        : 80.03% ( 477/596 )
================================================================================

## End-to-end browser journey

`e2e/journey.mjs` drives real Chrome against the running app (see `docs/e2e-results.txt` for the
full output of the run used for the README screenshots). It is a manual script and is not part of
`npm test`.
