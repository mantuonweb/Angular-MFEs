import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MyFeatureRoutingModule } from './my-feature-routing.module';
import { MyFeatureComponent } from './my-feature/my-feature.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [
  { path: '', component: MyFeatureComponent }
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    MyFeatureComponent,
    MyFeatureRoutingModule,
    RouterModule.forChild(routes)
  ]
})
export class MyFeatureModule { }
