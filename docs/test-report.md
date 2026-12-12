# Test report

Generated on 2026-12-12T12:54Z by running `npx vitest run --coverage` in each workspace
(Node v24.16.0, Vitest 5). Output below is verbatim except for ANSI colours.

## Server
      Coverage enabled with v8
 Test Files  5 passed (5)
      Tests  104 passed (104)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.96 |    80.64 |   99.03 |   96.96 |                   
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
Statements   : 96.96% ( 320/330 )
Branches     : 80.64% ( 100/124 )
Functions    : 99.03% ( 103/104 )
Lines        : 96.96% ( 288/297 )
================================================================================

## Client
      Coverage enabled with v8
 Test Files  10 passed (10)
      Tests  59 passed (59)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   74.09 |    66.46 |   61.27 |   77.75 |                   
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
 components/ui     |   87.09 |     87.5 |    75.6 |    92.1 |                   
  Field.tsx        |   66.66 |    84.61 |      50 |   63.63 | 84-117            
  Modal.tsx        |    87.5 |    33.33 |      75 |   93.33 | 20                
  ...wordField.tsx |     100 |    96.96 |     100 |     100 | 51                
  Toast.tsx        |   76.19 |       50 |   63.63 |     100 | 52-75             
  feedback.tsx     |   85.71 |     87.5 |      80 |   83.33 | 6                 
 context           |   75.86 |       50 |   72.72 |   76.92 |                   
  AuthContext.tsx  |   75.86 |       50 |   72.72 |   76.92 | 32-34,40-44       
 features/admin    |    33.8 |    33.33 |    4.54 |   37.73 |                   
  ...FormModal.tsx |   35.71 |    33.33 |    8.33 |   35.55 | 58-123            
  hooks.ts         |   26.66 |      100 |       0 |      50 | 7-10,17           
 features/bookings |   77.27 |    89.47 |   66.66 |   76.19 |                   
  BookingRow.tsx   |     100 |    89.47 |     100 |     100 | 19,55             
  hooks.ts         |   58.33 |      100 |      50 |   58.33 | 11-16             
 features/events   |   52.77 |    77.77 |      25 |   52.77 |                   
  ...ketsModal.tsx |       0 |        0 |       0 |       0 | 11-26             
  BookingPanel.tsx |    90.9 |    83.33 |      75 |    90.9 | 55                
  EventCard.tsx    |      75 |    88.88 |   33.33 |      75 | 82-91             
  hooks.ts         |   33.33 |        0 |       0 |   33.33 | 8-9,13-15,20-22   
 lib               |   88.23 |    89.65 |   80.95 |   88.09 |                   
  errors.ts        |      75 |       50 |      50 |      75 | 9                 
  format.ts        |   84.84 |      100 |   78.57 |   84.61 | 36,58-60          
 pages             |      92 |    83.33 |   95.45 |   94.31 |                   
  BookingsPage.tsx |   92.59 |    85.71 |   91.66 |   95.83 | 87                
  RegisterPage.tsx |   85.36 |    68.75 |     100 |   88.88 | 48,52-55          
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 74.09% ( 409/552 )
Branches     : 66.46% ( 222/334 )
Functions    : 61.27% ( 125/204 )
Lines        : 77.75% ( 367/472 )
================================================================================

## End-to-end browser journey

`e2e/journey.mjs` drives real Chrome against the running app (see `docs/e2e-results.txt` for the
full output of the run used for the README screenshots). It is a manual script and is not part of
`npm test`.
