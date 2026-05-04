import { Component, ChangeDetectionStrategy, signal, inject, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { CommonModule } from '@angular/common';

interface CancelOrderData {
  orderCode: string;
}

@Component({
  selector: 'app-cancel-order-dialog',
  imports: [
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzInputModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-4">
      <p class="mb-4 text-gray-700">
        Bạn có chắc chắn muốn hủy đơn hàng <strong class="text-red-600">{{data.orderCode}}</strong> không?
      </p>
      
      <div class="mb-4">
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Lý do hủy đơn <span class="text-red-500">*</span>
        </label>
        <textarea
          nz-input
          [(ngModel)]="cancelReason"
          (ngModelChange)="onReasonChange($event)"
          [nzAutosize]="{ minRows: 3, maxRows: 6 }"
          placeholder="Nhập lý do hủy đơn..."
          class="w-full"
        ></textarea>
        @if (showError()) {
          <p class="text-red-500 text-sm mt-1">Vui lòng nhập lý do hủy đơn</p>
        }
      </div>

      <div class="flex justify-end gap-3">
        <button
          nz-button
          nzType="default"
          (click)="onCancel()"
        >
          Hủy
        </button>
        <button
          nz-button
          nzType="primary"
          nzDanger
          [disabled]="!isValid()"
          (click)="onConfirm()"
        >
          Xác nhận
        </button>
      </div>
    </div>
  `,
  styles: ``
})
export class CancelOrderDialogComponent {
  private modalRef = inject(NzModalRef);
  readonly data: CancelOrderData = inject(NZ_MODAL_DATA);
  
  cancelReason = '';
  private reasonSignal = signal('');
  showError = signal(false);

  isValid = computed(() => this.reasonSignal().trim().length > 0);

  onReasonChange(value: string) {
    this.reasonSignal.set(value);
    if (this.showError()) {
      this.showError.set(false);
    }
  }

  onCancel() {
    this.modalRef.destroy();
  }

  onConfirm() {
    const trimmedReason = this.cancelReason.trim();
    if (!trimmedReason) {
      this.showError.set(true);
      return;
    }
    this.modalRef.destroy({ reason: trimmedReason });
  }
}

