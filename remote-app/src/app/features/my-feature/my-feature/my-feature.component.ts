import { Component } from '@angular/core';

@Component({
  selector: 'app-my-feature',
  template: `
    <div class="feature-container">
      <h2>Remote Micro Frontend</h2>
      <p>This component is loaded from the remote application!</p>
    </div>
  `,
  styles: [`
    .feature-container {
      padding: 20px;
      border: 2px solid #1976d2;
      border-radius: 8px;
      background-color: #f5f5f5;
    }
  `]
})
export class MyFeatureComponent { }
