# Angular Micro Frontends with Module Federation

Complete guide to building Micro Frontend Architecture using Angular and Webpack 5 Module Federation.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Configuration](#configuration)
- [Running the Applications](#running-the-applications)
- [How It Works](#how-it-works)
- [Troubleshooting](#troubleshooting)
- [Advanced Topics](#advanced-topics)
- [Best Practices](#best-practices)
- [Resources](#resources)

## 🎯 Overview

This project demonstrates a Micro Frontend (MFE) architecture using:
- **Angular 19**
- **Webpack 5 Module Federation**
- **@angular-architects/module-federation**

### What is Module Federation?

Module Federation allows multiple independent builds to form a single application. These builds act like containers and can share code between each other at runtime.

### Key Benefits

✅ **Independent Deployment** - Deploy micro frontends separately  
✅ **Team Autonomy** - Different teams own different features  
✅ **Technology Flexibility** - Mix different framework versions  
✅ **Lazy Loading** - Load features on demand  
✅ **Shared Dependencies** - Avoid code duplication  
✅ **Scalability** - Scale development across teams  

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │           Shell App (Host) - Port 4200            │  │
│  │  ┌─────────────┐         ┌──────────────────┐    │  │
│  │  │    Home     │         │  Remote Feature  │    │  │
│  │  │   (Local)   │         │  (Loaded from    │    │  │
│  │  │             │         │   Remote App)    │    │  │
│  │  └─────────────┘         └──────────────────┘    │  │
│  │                                  ▲                │  │
│  │                                  │                │  │
│  └──────────────────────────────────┼────────────────┘  │
│                                     │                   │
│                    Loads via Module Federation         │
│                                     │                   │
│  ┌──────────────────────────────────▼────────────────┐  │
│  │        Remote App (MFE) - Port 4201               │  │
│  │  Exposes: MyFeatureModule                         │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 📦 Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Angular CLI**: v19.x

```bash
node --version  # v18+
npm --version   # v9+
ng version      # v19+
```

## 📁 Project Structure

```
Angular-MFES/
├── shell-app/                    # Host Application (Port 4200)
│   ├── src/
│   │   ├── app/
│   │   │   ├── home/            # Local home module
│   │   │   │   ├── home.component.ts
│   │   │   │   ├── home.component.html
│   │   │   │   ├── home.component.css
│   │   │   │   └── home.module.ts
│   │   │   ├── app.component.ts
│   │   │   ├── app.module.ts
│   │   │   └── app-routing.module.ts
│   │   └── main.ts
│   ├── webpack.config.js         # Module Federation config
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   └── package.json
│
└── remote-app/                   # Remote Application (Port 4201)
    ├── src/
    │   ├── app/
    │   │   ├── features/
    │   │   │   └── my-feature/  # Exposed feature module
    │   │   │       ├── my-feature.component.ts
    │   │   │       ├── my-feature.component.html
    │   │   │       ├── my-feature.component.css
    │   │   │       └── my-feature.module.ts
    │   │   ├── app.component.ts
    │   │   ├── app.module.ts
    │   │   └── app-routing.module.ts
    │   └── main.ts
    ├── webpack.config.js         # Module Federation config
    ├── tsconfig.json
    ├── tsconfig.app.json
    └── package.json
```

## 🚀 Installation & Setup

### Step 1: Create Shell Application

```bash
# Create new Angular app
ng new shell-app --routing

# Navigate to project
cd shell-app

# Install Module Federation
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps

# Initialize Module Federation
npx ng g @angular-architects/module-federation:init --project shell-app --port 4200 --type host
```

### Step 2: Create Remote Application

```bash
# Navigate back to root
cd ..

# Create remote app
ng new remote-app --routing

# Navigate to project
cd remote-app

# Install Module Federation
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps

# Initialize Module Federation
npx ng g @angular-architects/module-federation:init --project remote-app --port 4201 --type remote
```

### Step 3: Create Feature Module in Remote App

```bash
# Generate feature module
ng generate module features/my-feature --routing

# Generate component
ng generate component features/my-feature
```

## ⚙️ Configuration

### Remote App Configuration

#### 1. webpack.config.js

```javascript:remote-app/webpack.config.js
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'remoteApp',
  
  filename: 'remoteEntry.js',
  
  exposes: {
    './MyFeatureModule': './src/app/features/my-feature/my-feature.module.ts',
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
```

#### 2. my-feature.module.ts

```typescript:remote-app/src/app/features/my-feature/my-feature.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MyFeatureComponent } from './my-feature.component';

const routes: Routes = [
  { path: '', component: MyFeatureComponent }
];

@NgModule({
  declarations: [
    MyFeatureComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class MyFeatureModule { }
```

#### 3. my-feature.component.ts

```typescript:remote-app/src/app/features/my-feature/my-feature.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-my-feature',
  templateUrl: './my-feature.component.html',
  styleUrls: ['./my-feature.component.css']
})
export class MyFeatureComponent { }
```

#### 4. my-feature.component.html

```html:remote-app/src/app/features/my-feature/my-feature.component.html
<div class="feature-container">
  <h2>Remote Micro Frontend</h2>
  <p>This component is loaded from the remote application!</p>
  <p>Port: 4201</p>
</div>
```

#### 5. my-feature.component.css

```css:remote-app/src/app/features/my-feature/my-feature.component.css
.feature-container {
  padding: 20px;
  border: 2px solid #1976d2;
  border-radius: 8px;
  background-color: #f5f5f5;
  margin: 20px;
}

h2 {
  color: #1976d2;
  margin-bottom: 10px;
}

p {
  margin: 5px 0;
  color: #333;
}
```

#### 6. tsconfig.app.json

```json:remote-app/tsconfig.app.json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts",
    "src/**/*.ts"
  ],
  "exclude": [
    "src/test.ts",
    "src/**/*.spec.ts"
  ]
}
```

### Shell App Configuration

#### 1. webpack.config.js

```javascript:shell-app/webpack.config.js
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  remotes: {
    "remoteApp": "http://localhost:4201/remoteEntry.js",
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
```

#### 2. Create Home Module

```bash
ng generate module home --routing
ng generate component home
```

#### 3. home.module.ts

```typescript:shell-app/src/app/home/home.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home.component';

const routes: Routes = [
  { path: '', component: HomeComponent }
];

@NgModule({
  declarations: [
    HomeComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class HomeModule { }
```

#### 4. home.component.ts

```typescript:shell-app/src/app/home/home.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent { }
```

#### 5. home.component.html

```html:shell-app/src/app/home/home.component.html
<div class="home-container">
  <h1>Shell Application (Host)</h1>
  <p>Welcome to the Micro Frontend Architecture</p>
  <div class="info-box">
    <h3>Available Micro Frontends:</h3>
    <ul>
      <li>Remote Feature (Port 4201)</li>
    </ul>
  </div>
  <nav>
    <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
    <a routerLink="/remote-feature" routerLinkActive="active">Remote Feature</a>
  </nav>
</div>
```

#### 6. home.component.css

```css:shell-app/src/app/home/home.component.css
.home-container {
  padding: 20px;
}

.info-box {
  background-color: #f0f0f0;
  padding: 15px;
  border-radius: 8px;
  margin: 20px 0;
}

.info-box h3 {
  margin-top: 0;
  color: #1976d2;
}

.info-box ul {
  list-style-type: none;
  padding-left: 0;
}

.info-box li {
  padding: 5px 0;
}

nav {
  margin-top: 20px;
  display: flex;
  gap: 15px;
}

nav a {
  padding: 10px 20px;
  text-decoration: none;
  background-color: #1976d2;
  color: white;
  border-radius: 4px;
  transition: background-color 0.3s;
}

nav a:hover {
  background-color: #1565c0;
}

nav a.active {
  background-color: #0d47a1;
}
```

#### 7. app-routing.module.ts

```typescript:shell-app/src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'remote-feature',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './MyFeatureModule'
      })
      .then(m => m.MyFeatureModule)
      .catch(err => {
        console.error('Error loading remote module:', err);
        throw err;
      })
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
```

#### 8. app.component.ts

```typescript:shell-app/src/app/app.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Shell Application';
}
```

#### 9. app.component.html

```html:shell-app/src/app/app.component.html
<div class="app-container">
  <header>
    <h1>🚀 Micro Frontend Shell</h1>
    <p>Module Federation with Angular</p>
  </header>
  <main>
    <router-outlet></router-outlet>
  </main>
  <footer>
    <p>Shell App running on port 4200 | Remote App on port 4201</p>
  </footer>
</div>
```

#### 10. app.component.css

```css:shell-app/src/app/app.component.css
.app-container {
  font-family: Arial, sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);
  color: white;
  padding: 30px 20px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

header h1 {
  margin: 0 0 10px 0;
  font-size: 2em;
}

header p {
  margin: 0;
  opacity: 0.9;
}

main {
  flex: 1;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

footer {
  background-color: #f5f5f5;
  padding: 15px;
  text-align: center;
  color: #666;
  border-top: 1px solid #ddd;
}

footer p {
  margin: 0;
  font-size: 0.9em;
}
```

## 🏃 Running the Applications

### Start Remote App (Terminal 1)

```bash
cd remote-app
ng serve --port 4201
```

Wait for: `✔ Compiled successfully.`

### Start Shell App (Terminal 2)

```bash
cd shell-app
ng serve --port 4200
```

Wait for: `✔ Compiled successfully.`

### Access the Applications

- **Shell App**: http://localhost:4200
- **Remote App**: http://localhost:4201
- **Remote Feature in Shell**: http://localhost:4200/remote-feature

## 🔍 How It Works

### 1. Module Federation Setup

```javascript
// Remote exposes modules
exposes: {
  './MyFeatureModule': './src/app/features/my-feature/my-feature.module.ts'
}

// Shell consumes modules
remotes: {
  "remoteApp": "http://localhost:4201/remoteEntry.js"
}
```

### 2. Runtime Loading

```typescript
// Shell loads remote module at runtime
loadRemoteModule({
  type: 'module',
  remoteEntry: 'http://localhost:4201/remoteEntry.js',
  exposedModule: './MyFeatureModule'
})
```

### 3. Shared Dependencies

```javascript
shared: {
  ...shareAll({ 
    singleton: true,      // Only one instance
    strictVersion: true,  // Enforce version matching
    requiredVersion: 'auto' // Use package.json version
  })
}
```

### 4. Lazy Loading

The remote module is only loaded when the user navigates to `/remote-feature`, not on initial page load.

## 🐛 Troubleshooting

### Issue 1: TypeScript Compilation Error

**Error:**
```
Error: /path/to/my-feature.module.ts is missing from the TypeScript compilation
```

**Why it happens:**
- TypeScript compiler hasn't indexed the new files yet
- `tsconfig.app.json` has restrictive include patterns
- Build cache is out of sync

**Solution:**

Update `tsconfig.app.json`:

```json
{
  "include": [
    "src/**/*.d.ts",
    "src/**/*.ts"
  ]
}
```

Then restart the dev server:

```bash
# Stop current server (Ctrl+C)
ng serve --port 4201
```

Or clear cache:

```bash
rm -rf .angular/cache
ng serve --port 4201
```

### Issue 2: Module Federation Installation Error

**Error:**
```
npm error ERESOLVE unable to resolve dependency tree
npm error peer @angular-devkit/build-angular@">=20.0.0" from ngx-build-plus@20.0.0
```

**Why it happens:**
- Version mismatch between `@angular-devkit/build-angular` and `ngx-build-plus`
- Peer dependency conflicts

**Solution:**

```bash
npm install @angular-architects/module-federation@^19.0.0 --save-dev --legacy-peer-deps
```

### Issue 3: Remote Module Not Loading

**Error in Console:**
```
Error loading remote module
```

**Why it happens:**
- Remote app not running
- CORS issues
- Wrong URL in configuration
- Network/firewall blocking

**Solutions:**

1. Ensure remote app is running on port 4201:
```bash
cd remote-app
ng serve --port 4201
```

2. Check browser console for CORS errors

3. Verify `remoteEntry.js` is accessible: http://localhost:4201/remoteEntry.js

4. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)

5. Check webpack.config.js has correct URL:
```javascript
remotes: {
  "remoteApp": "http://localhost:4201/remoteEntry.js",
}
```

### Issue 4: Version Mismatch

**Error:**
```
Shared module is not available for eager consumption
```

**Why it happens:**
- Different Angular versions between shell and remote
- Incompatible dependency versions

**Solution:**

Ensure both apps use the same Angular version:

```bash
# In both shell-app and remote-app
npm list @angular/core
```

Update if needed:

```bash
ng update @angular/core @angular/cli
```

### Issue 5: Port Already in Use

**Error:**
```
Port 4200 is already in use
```

**Why it happens:**
- Previous dev server still running
- Another application using the port

**Solution:**

```bash
# Kill process on port (Mac/Linux)
lsof -ti:4200 | xargs kill -9

# Kill process on port (Windows)
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Or use different port
ng serve --port 4300
```

### Issue 6: Build Cache Issues

**Error:**
```
Module not found or compilation errors after changes
```

**Why it happens:**
- Stale Angular build cache
- Webpack cache corruption

**Solution:**

```bash
# Clear Angular cache
rm -rf .angular

# Clear node modules cache
rm -rf node_modules/.cache

# Full clean
rm -rf .angular node_modules/.cache dist
npm install
ng serve
```

## 🚀 Advanced Topics

### 1. Dynamic Remote Configuration

Create environment-based configuration:

```json:shell-app/src/assets/mfe.config.json
{
  "remotes": {
    "remoteApp": "http://localhost:4201/remoteEntry.js"
  }
}
```

```typescript:shell-app/src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

const routes: Routes = [
  {
    path: 'remote-feature',
    loadChildren: () =>
      fetch('/assets/mfe.config.json')
        .then(res => res.json())
        .then(config => 
          loadRemoteModule({
            type: 'module',
            remoteEntry: config.remotes.remoteApp,
            exposedModule: './MyFeatureModule'
          })
        )
        .then(m => m.MyFeatureModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
```

### 2. Shared Services Across MFEs

```typescript:shared/services/shared-state.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AppState {
  user?: any;
  theme?: string;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class SharedStateService {
  private state$ = new BehaviorSubject<AppState>({});
  
  getState(): Observable<AppState> {
    return this.state$.asObservable();
  }
  
  setState(data: Partial<AppState>): void {
    this.state$.next({ ...this.state$.value, ...data });
  }
  
  clearState(): void {
    this.state$.next({});
  }
}
```

Usage in components:

```typescript
import { Component, OnInit } from '@angular/core';
import { SharedStateService } from '../services/shared-state.service';

@Component({
  selector: 'app-my-feature',
  template: `
    <div>
      <h2>Shared State: {{ (state$ | async)?.user?.name }}</h2>
      <button (click)="updateState()">Update State</button>
    </div>
  `
})
export class MyFeatureComponent implements OnInit {
  state$ = this.sharedState.getState();
  
  constructor(private sharedState: SharedStateService) {}
  
  ngOnInit() {
    this.sharedState.setState({ user: { name: 'John Doe' } });
  }
  
  updateState() {
    this.sharedState.setState({ theme: 'dark' });
  }
}
```

### 3. Authentication Across MFEs

```typescript:shared/services/auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser$ = new BehaviorSubject<User | null>(null);
  private isAuthenticated$ = new BehaviorSubject<boolean>(false);
  
  constructor(private router: Router) {
    this.loadUserFromStorage();
  }
  
  login(email: string, password: string): Observable<User> {
    // Implement your login logic
    return new Observable(observer => {
      // Simulate API call
      const user: User = {
        id: '1',
        name: 'John Doe',
        email: email,
        roles: ['user']
      };
      
      this.currentUser$.next(user);
      this.isAuthenticated$.next(true);
      localStorage.setItem('user', JSON.stringify(user));
      
      observer.next(user);
      observer.complete();
    });
  }
  
  logout(): void {
    this.currentUser$.next(null);
    this.isAuthenticated$.next(false);
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
  
  getCurrentUser(): Observable<User | null> {
    return this.currentUser$.asObservable();
  }
  
  isAuthenticated(): Observable<boolean> {
    return this.isAuthenticated$.asObservable();
  }
  
  hasRole(role: string): boolean {
    const user = this.currentUser$.value;
    return user ? user.roles.includes(role) : false;
  }
  
  private loadUserFromStorage(): void {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      this.currentUser$.next(user);
      this.isAuthenticated$.next(true);
    }
  }
}
```

Auth Guard:

```typescript:shared/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}
  
  canActivate(): Observable<boolean | UrlTree> {
    return this.authService.isAuthenticated().pipe(
      map(isAuth => {
        if (isAuth) {
          return true;
        }
        return this.router.createUrlTree(['/login']);
      })
    );
  }
}
```

### 4. Multiple Remotes

```javascript:shell-app/webpack.config.js
const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  remotes: {
    "remoteApp": "http://localhost:4201/remoteEntry.js",
    "productsApp": "http://localhost:4202/remoteEntry.js",
    "ordersApp": "http://localhost:4203/remoteEntry.js",
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
```

Routing for multiple remotes:

```typescript:shell-app/src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'remote-feature',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './MyFeatureModule'
      }).then(m => m.MyFeatureModule)
  },
  {
    path: 'products',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4202/remoteEntry.js',
        exposedModule: './ProductsModule'
      }).then(m => m.ProductsModule)
  },
  {
    path: 'orders',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4203/remoteEntry.js',
        exposedModule: './OrdersModule'
      }).then(m => m.OrdersModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
```

### 5. Production Build & Deployment

#### Build for Production

```bash
# Build remote app
cd remote-app
ng build --configuration production

# Build shell app
cd ../shell-app
ng build --configuration production
```

#### Environment-specific Configuration

```typescript:shell-app/src/environments/environment.prod.ts
export const environment = {
  production: true,
  remotes: {
    remoteApp: 'https://remote.yourdomain.com/remoteEntry.js',
    productsApp: 'https://products.yourdomain.com/remoteEntry.js',
    ordersApp: 'https://orders.yourdomain.com/remoteEntry.js',
  }
};
```

```typescript:shell-app/src/environments/environment.ts
export const environment = {
  production: false,
  remotes: {
    remoteApp: 'http://localhost:4201/remoteEntry.js',
    productsApp: 'http://localhost:4202/remoteEntry.js',
    ordersApp: 'http://localhost:4203/remoteEntry.js',
  }
};
```

Update routing to use environment:

```typescript:shell-app/src/app/app-routing.module.ts
import { environment } from '../environments/environment';

const routes: Routes = [
  {
    path: 'remote-feature',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: environment.remotes.remoteApp,
        exposedModule: './MyFeatureModule'
      }).then(m => m.MyFeatureModule)
  }
];
```