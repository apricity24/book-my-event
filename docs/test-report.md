# Test report

Generated on 2026-12-12T12:01Z by running `npx vitest run --coverage` in each workspace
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
 Test Files  6 passed (6)
      Tests  31 passed (31)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   66.66 |    57.74 |      50 |   71.81 |                   
 api               |   37.87 |     2.94 |   13.79 |   47.16 |                   
  auth.ts          |   42.85 |      100 |       0 |      60 | 5,8               
  bookings.ts      |   33.33 |      100 |       0 |   42.85 | 5-6,10,13         
  client.ts        |    37.5 |     2.94 |      50 |   42.85 | 6,32-70           
  events.ts        |   35.29 |      100 |       0 |      50 | 5,8,11,14,19-20   
 components/ui     |   80.32 |    81.57 |   66.66 |   88.23 |                   
  Field.tsx        |   66.66 |    84.61 |      50 |   63.63 | 83-110            
  Modal.tsx        |    87.5 |    33.33 |      75 |   93.33 | 20                
  Toast.tsx        |   76.19 |       50 |   63.63 |     100 | 45-60             
  feedback.tsx     |   85.71 |     87.5 |      80 |   83.33 | 6                 
 context           |   75.86 |       50 |   72.72 |   76.92 |                   
  AuthContext.tsx  |   75.86 |       50 |   72.72 |   76.92 | 32-34,40-44       
 features/admin    |    33.8 |    33.33 |    4.54 |   37.73 |                   
  ...FormModal.tsx |   35.71 |    33.33 |    8.33 |   35.55 | 58-122            
  hooks.ts         |   26.66 |      100 |       0 |      50 | 7-10,17           
 features/bookings |   76.19 |     92.3 |   66.66 |      75 |                   
  BookingRow.tsx   |     100 |     92.3 |     100 |     100 | 12                
  hooks.ts         |   58.33 |      100 |      50 |   58.33 | 11-16             
 features/events   |      65 |    71.42 |      30 |      65 |                   
  BookingPanel.tsx |    90.9 |    83.33 |      75 |    90.9 | 55                
  hooks.ts         |   33.33 |        0 |       0 |   33.33 | 8-9,13-15,20-22   
 lib               |   81.81 |       85 |   71.42 |   82.14 |                   
  errors.ts        |      75 |       50 |      50 |      75 | 9                 
  format.ts        |      75 |      100 |      70 |   76.47 | 36,58-60          
 pages             |   91.66 |    83.33 |   95.23 |   94.04 |                   
  BookingsPage.tsx |      92 |    85.71 |    90.9 |   95.45 | 80                
  RegisterPage.tsx |      85 |    68.75 |     100 |   88.57 | 45,49-52          
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 66.66% ( 266/399 )
Branches     : 57.74% ( 138/239 )
Functions    : 50% ( 74/148 )
Lines        : 71.81% ( 242/337 )
================================================================================

## End-to-end browser journey

`e2e/journey.mjs` drives real Chrome against the running app (see `docs/e2e-results.txt` for the
full output of the run used for the README screenshots). It is a manual script and is not part of
`npm test`.
