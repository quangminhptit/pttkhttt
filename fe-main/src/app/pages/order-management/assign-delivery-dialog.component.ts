import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { CommonModule } from '@angular/common';

interface DeliveryEmployee {
  employeeCode: string;
  name: string;
  phoneNumber: string;
}

interface AssignDeliveryData {
  orderCode: string;
  employee?: DeliveryEmployee;
}

@Component({
  selector: 'app-assign-delivery-dialog',
  imports: [
    CommonModule,
    NzButtonModule,
    NzIconModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="assign-delivery-dialog p-6">
      <h2 class="text-2xl font-bold text-gray-800 border-b pb-4 mb-6 flex items-center gap-2">
        <span nz-icon nzType="car" nzTheme="outline"></span>
        <span>Success Assign</span>
      </h2>

      <div class="py-6">
        <div class="space-y-6">
          <!-- Order Info -->
          <div class="bg-blue-50 p-4 rounded-lg">
            <div class="flex items-center space-x-2">
              <span class="font-semibold text-gray-700">Order Code:</span>
              <span class="font-mono text-blue-600 font-bold">{{data.orderCode}}</span>
            </div>
          </div>

          <!-- Employee Info -->
          @if (data.employee) {
            <div>
              <h3 class="text-lg font-semibold text-gray-800 mb-4">Assigned Delivery Employee</h3>
              <div class="bg-white border-2 border-gray-200 rounded-lg p-6 space-y-4">
                <div class="flex items-start">
                  <div class="bg-blue-500 text-white p-3 rounded-full mr-4 flex items-center justify-center w-14 h-14">
                    <span nz-icon nzType="user" nzTheme="outline" class="text-3xl"></span>
                  </div>
                  <div class="flex-1 space-y-3">
                    <div class="flex">
                      <span class="w-40 font-semibold text-gray-600">Employee Code:</span>
                      <span class="font-mono text-gray-900 font-semibold">{{data.employee.employeeCode}}</span>
                    </div>
                    <div class="flex">
                      <span class="w-40 font-semibold text-gray-600">Name:</span>
                      <span class="text-gray-900 font-semibold">{{data.employee.name}}</span>
                    </div>
                    <div class="flex">
                      <span class="w-40 font-semibold text-gray-600">Phone Number:</span>
                      <span class="text-gray-900 font-semibold">{{data.employee.phoneNumber}}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          } @else {
            <div>
              <h3 class="text-lg font-semibold text-gray-800 mb-4">No Delivery Employee Assigned</h3>
              <div class="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <span nz-icon nzType="user-delete" nzTheme="outline" class="text-6xl text-gray-400 mx-auto mb-4"></span>
                <p class="text-gray-600">No delivery employee has been assigned to this order yet.</p>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="flex flex-row flex-nowrap justify-end gap-2 border-t pt-4">
        @if (data.employee) {
          <button
            nz-button
            nzType="primary"
            nzDanger
            (click)="onUnassign()"
            class="flex items-center gap-1"
          >
            <span nz-icon nzType="user-delete" nzTheme="outline"></span>
            <span>Cancel assignment</span>
          </button>

          <button
            nz-button
            nzType="primary"
            (click)="onContactEmployee()"
            class="flex items-center gap-1"
          >
            <span nz-icon nzType="phone" nzTheme="outline"></span>
            <span>Contact Employee</span>
          </button>
          
          <button
            nz-button
            nzType="primary"
            (click)="onHandOver()"
            class="flex items-center gap-1"
          >
            <span nz-icon nzType="check-circle" nzTheme="outline"></span>
            <span>Handed Over</span>
          </button>
        } @else {
          <button
            nz-button
            nzType="primary"
            (click)="onAssign()"
            class="flex items-center gap-2"
          >
            <span nz-icon nzType="user-add" nzTheme="outline"></span>
            <span>Assign Employee</span>
          </button>
        }
      </div>
    </div>
  `,
  styles: `
    .assign-delivery-dialog {
      min-width: 650px;
      max-width: 700px;
    }
  `
})
export class AssignDeliveryDialogComponent {
  private modalRef = inject(NzModalRef);
  data = inject<AssignDeliveryData>(NZ_MODAL_DATA);

  onAssign() {
    // TODO: Implement assign employee logic
    // For now, just close with a result
    this.modalRef.close({ action: 'assign' });
  }

  onContactEmployee() {
    const employee = this.data.employee;
    if (employee) {
      console.log('Contacting employee:', employee);
      alert(`Calling ${employee.name} at ${employee.phoneNumber}`);
      // TODO: Implement contact logic (call, SMS, etc.)
    }
  }

  onHandOver() {
    if (confirm('Are you sure you want to mark this order as handed over to the delivery employee?')) {
      console.log('Marking order as handed over:', this.data.orderCode);
      // TODO: Implement hand over logic
      this.modalRef.close({ action: 'handover' });
    }
  }

  onUnassign() {
    if (confirm('Are you sure you want to unassign the delivery employee from this order?')) {
      console.log('Unassigning delivery employee from order:', this.data.orderCode);
      // TODO: Implement unassign logic
      this.modalRef.close({ action: 'unassign' });
    }
  }
}

