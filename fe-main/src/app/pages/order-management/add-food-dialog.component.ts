import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

interface Food {
  id: number;
  code: string | null;
  name: string;
  price: number;
  salePercent: number;
  description: string | null;
  createdAt: string;
  quantity: number;
}

@Component({
  selector: 'app-add-food-dialog',
  imports: [
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzIconModule,
    NzInputModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full max-h-[80vh]">
      <!-- Header -->
      <div class="border-b border-gray-200 pb-4">
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Add Food to Order</h2>
        
        <!-- Search Bar -->
        <div class="flex items-center gap-2">
          <nz-input-group [nzPrefix]="prefixIconSearch" class="flex-1">
            <input
              nz-input
              [(ngModel)]="searchQuery"
              placeholder="Tìm món ăn theo tên"
              (keyup.enter)="search()"
              class="py-2"
            />
          </nz-input-group>
          <ng-template #prefixIconSearch>
            <span nz-icon nzType="search" nzTheme="outline"></span>
          </ng-template>
          
          <button
            nz-button
            nzType="primary"
            (click)="search()"
            [nzLoading]="isLoading()"
            [disabled]="isLoading()"
            class="flex items-center gap-2"
          >
            <span nz-icon nzType="search" nzTheme="outline"></span>
            <span>Tìm kiếm</span>
          </button>
        </div>
      </div>

      <!-- Food List Table -->
      <div class="flex-1 overflow-auto mt-4">
        <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-100 border-b-2 border-gray-300 sticky top-0">
              <tr>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">No.</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Food Code</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Food Name</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Original Price</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Sale</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Final Price</th>
                <th class="px-6 py-4 text-center text-sm font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              @if (filteredFoods().length > 0) {
                @for (food of filteredFoods(); track food.id; let idx = $index) {
                  <tr class="border-b border-gray-200 hover:bg-blue-50 transition-colors">
                    <td class="px-6 py-4 text-sm text-gray-700">{{ idx + 1 }}</td>
                    <td class="px-6 py-4 text-sm font-mono text-gray-700">{{ food.code || 'N/A' }}</td>
                    <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ food.name }}</td>
                    <td class="px-6 py-4 text-sm text-gray-700">
                      {{ formatCurrency(food.price) }}
                    </td>
                    <td class="px-6 py-4 text-sm">
                      @if (food.salePercent > 0) {
                        <span class="text-xs bg-red-500 text-white px-2 py-1 rounded">
                          -{{ food.salePercent }}%
                        </span>
                      } @else {
                        <span class="text-gray-400">—</span>
                      }
                    </td>
                    <td class="px-6 py-4 text-sm">
                      @if (food.salePercent > 0) {
                        <span class="font-bold text-red-600">{{ formatCurrency(calculateFinalPrice(food)) }}</span>
                      } @else {
                        <span class="text-gray-700">{{ formatCurrency(food.price) }}</span>
                      }
                    </td>
                    <td class="px-6 py-4">
                      <div class="flex items-center justify-center">
                        <button
                          nz-button
                          nzType="primary"
                          (click)="addFood(food)"
                          class="flex items-center gap-2"
                        >
                          <span nz-icon nzType="plus" nzTheme="outline"></span>
                          <span>Thêm</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              } @else {
                <tr>
                  <td colspan="7" class="px-6 py-20 text-center">
                    <div class="flex flex-col items-center justify-center">
                      <span nz-icon nzType="search" nzTheme="outline" class="text-6xl text-gray-300 mb-4"></span>
                      <p class="text-lg text-gray-400">Nhập từ khóa và tìm kiếm để xem danh sách món ăn</p>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Footer -->
      <div class="border-t border-gray-200 pt-4 mt-4">
        <div class="flex justify-end">
          <button
            nz-button
            nzType="default"
            (click)="close()"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding: 24px;
    }
  `
})
export class AddFoodDialogComponent {
  private modalRef = inject(NzModalRef);
  private http = inject(HttpClient);
  private message = inject(NzMessageService);

  foods = signal<Food[]>([]);
  searchQuery = '';
  isLoading = signal(false);

  filteredFoods = computed(() => this.foods());

  search() {
    const query = this.searchQuery.trim();
    if (!query) {
      this.message.warning('Vui lòng nhập từ khóa tìm kiếm');
      return;
    }

    this.isLoading.set(true);
    this.http.get<Food[]>(`${environment.apiBaseUrl}/search-food`, {
      params: { name: query }
    }).subscribe({
      next: (response) => {
        this.foods.set(response);
        if (response.length === 0) {
          this.message.info('Không tìm thấy món ăn nào');
        } else {
          this.message.success(`Tìm thấy ${response.length} món ăn`);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error searching food:', error);
        this.message.error('Có lỗi xảy ra khi tìm kiếm món ăn');
        this.isLoading.set(false);
      }
    });
  }

  calculateFinalPrice(food: Food): number {
    return Math.round(food.price * (1 - food.salePercent / 100));
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  addFood(food: Food) {
    console.log('Adding food to order:', food);
    this.modalRef.close({ 
      selectedFood: food,
      quantity: 1 
    });
  }

  close() {
    this.modalRef.close();
  }
}

