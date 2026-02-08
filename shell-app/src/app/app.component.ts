import { Component } from '@angular/core';
import { RouterOutlet } from "@angular/router";

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <header>
        <h1>Micro Frontend Shell</h1>
      </header>
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      font-family: Arial, sans-serif;
    }
    header {
      background-color: #1976d2;
      color: white;
      padding: 20px;
      text-align: center;
    }
    main {
      padding: 20px;
    }
  `],
  imports: [RouterOutlet]
})
export class AppComponent { }
