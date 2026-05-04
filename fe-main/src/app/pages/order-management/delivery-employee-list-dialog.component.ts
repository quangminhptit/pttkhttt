import { Component, ChangeDetectionStrategy, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageService } from 'ng-zorro-antd/message';
import { environment } from '../../../environments/environment';
import { WebSocketService } from '../../services/websocket.service';

interface DeliveryEmployee {
  id: number;
  username: string;
  fullName: string;
  phoneNumber: string;
  employeeCode: string;
  role: string;
  shippedOrders: number;
}

@Component({
  selector: 'app-delivery-employee-list-dialog',
  imports: [
    CommonModule,
    NzButtonModule,
    NzTableModule,
    NzSpinModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-4">
      <h2 class="text-xl font-semibold text-gray-800 mb-4">Chọn nhân viên giao hàng</h2>
      
      @if (isLoading()) {
        <div class="flex justify-center items-center py-10">
          <span nz-icon nzType="loading" nzTheme="outline" class="text-3xl text-blue-500"></span>
        </div>
      } @else if (employees().length === 0) {
        <div class="text-center py-10 text-gray-500">
          Không có nhân viên giao hàng nào có thể phân công
        </div>
      } @else {
        <nz-table
          [nzData]="employees()"
          [nzShowPagination]="false"
          [nzFrontPagination]="false"
        >
          <thead>
            <tr>
              <th>Mã nhân viên</th>
              <th>Tên nhân viên</th>
              <th>Số điện thoại</th>
              <th class="text-center">Số đơn đã giao trong ngày</th>
              <th class="text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            @for (employee of employees(); track employee.id) {
              <tr>
                <td>
                  <span class="font-mono text-blue-600 font-semibold">{{employee.employeeCode}}</span>
                </td>
                <td>
                  <span class="font-semibold">{{employee.fullName}}</span>
                </td>
                <td>
                  <span>{{employee.phoneNumber}}</span>
                </td>
                <td class="text-center">
                  <span>{{employee.shippedOrders || 0}}</span>
                </td>
                <td class="text-center">
                  <button
                    nz-button
                    nzType="primary"
                    nzSize="small"
                    (click)="selectEmployee(employee)"
                    [nzLoading]="isAssigning()"
                    [disabled]="isAssigning()"
                  >
                    Phân công
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </nz-table>
      }

      <div class="mt-4 flex justify-end">
        <button
          nz-button
          nzType="default"
          (click)="cancel()"
        >
          Hủy
        </button>
      </div>
    </div>
  `,
  styles: ``
})
export class DeliveryEmployeeListDialogComponent implements OnInit {
  private http = inject(HttpClient);
  private modal = inject(NzModalRef);
  private message = inject(NzMessageService);
  private modalData = inject(NZ_MODAL_DATA, { optional: true });
  private wsService = inject(WebSocketService);
  
  employees = signal<DeliveryEmployee[]>([]);
  isLoading = signal(false);
  isAssigning = signal(false);
  orderId: number = 0;

  ngOnInit() {
    // Lấy orderId từ modal data
    if (this.modalData && this.modalData.orderId) {
      this.orderId = this.modalData.orderId;
    }
    this.loadDeliveryEmployees();
  }

  loadDeliveryEmployees() {
    this.isLoading.set(true);
    
    this.http.get<DeliveryEmployee[]>(`${environment.apiBaseUrl}/get-employee-list-by-role`, {
      params: { role: 'DeliveryEmployee' }
    }).subscribe({
      next: (response) => {
        this.employees.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading delivery employees:', error);
        this.message.error('Có lỗi xảy ra khi tải danh sách nhân viên giao hàng');
        this.isLoading.set(false);
      }
    });
  }

  selectEmployee(employee: DeliveryEmployee) {
    if (!this.orderId) {
      this.message.error('Không tìm thấy thông tin đơn hàng');
      return;
    }

    this.isAssigning.set(true);

    this.http.post(`${environment.apiBaseUrl}/assign-deliver`, null, {
      params: {
        orderId: this.orderId.toString(),
        employeeId: employee.id.toString()
      }
    }).subscribe({
      next: () => {
        this.message.success(`Đã phân công nhân viên ${employee.fullName} thành công!`);
        
        // Gửi WebSocket notification tới nhân viên giao hàng
        this.sendWebSocketNotification(employee.id);
        
        this.isAssigning.set(false);
        this.modal.close({ success: true });
        
        // Reload trang sau khi đóng modal
        setTimeout(() => {
          window.location.reload();
        }, 500);
      },
      error: (error) => {
        console.error('Error assigning delivery employee:', error);
        this.message.error('Có lỗi xảy ra khi phân công nhân viên giao hàng');
        this.isAssigning.set(false);
      }
    });
  }

  private sendWebSocketNotification(employeeId: number) {
    try {
      // Tìm employee để lấy username
      const employee = this.employees().find(e => e.id === employeeId);
      if (!employee) {
        console.error('Employee not found');
        return;
      }

      if (this.wsService.isConnected()) {
        // Gửi message tới /send-assign-noti với employeeUsername và type
        this.wsService.sendMessage('/app/send-assign-noti', {
          employeeUsername: employee.username,
          type: 'ASSIGN'
        });
        console.log('WebSocket notification sent to employee:', employee.username, 'with type: ASSIGN');
      } else {
        console.warn('WebSocket is not connected, skip sending notification');
      }
    } catch (error) {
      console.error('Error sending WebSocket notification:', error);
    }
  }

  cancel() {
    this.modal.close();
  }
}

