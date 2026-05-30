import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges
} from '@angular/core';

export interface PageEvent {
  pageIndex: number;
  pageSize: number;
  totalElements: number;
}

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
  standalone: false
})
export class PaginationComponent implements OnChanges {

  // Required inputs
  @Input() totalElements = 0;
  @Input() pageSize = 20;
  @Input() pageIndex = 0;

  // Optional inputs
  @Input() pageSizeOptions = [10, 20, 50, 100];
  @Input() showFirstLast = true;
  @Input() showPageInfo = true;

  // Output
  @Output() pageChange = new EventEmitter<PageEvent>();

  totalPages = 0;
  pages: number[] = [];
  startItem = 0;
  endItem = 0;

  ngOnChanges(changes: SimpleChanges): void {
    this.calculate();
  }

  calculate(): void {
    this.totalPages = Math.ceil(this.totalElements / this.pageSize);
    this.startItem = this.pageIndex * this.pageSize + 1;
    this.endItem = Math.min(
      (this.pageIndex + 1) * this.pageSize,
      this.totalElements
    );
    this.buildPageNumbers();
  }

  buildPageNumbers(): void {
    const total = this.totalPages;
    const current = this.pageIndex;
    const pages: number[] = [];

    if (total <= 7) {
      // Show all pages
      for (let i = 0; i < total; i++) pages.push(i);
    } else {
      // Always show first
      pages.push(0);

      if (current > 3) pages.push(-1); // ellipsis

      // Pages around current
      const start = Math.max(1, current - 1);
      const end = Math.min(total - 2, current + 1);
      for (let i = start; i <= end; i++) pages.push(i);

      if (current < total - 4) pages.push(-1); // ellipsis

      // Always show last
      pages.push(total - 1);
    }

    this.pages = pages;
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages || page === this.pageIndex) return;
    this.pageIndex = page;
    this.calculate();
    this.emit();
  }

  changePageSize(size: number): void {
    this.pageSize = size;
    this.pageIndex = 0;
    this.calculate();
    this.emit();
  }

  prev(): void {
    this.goToPage(this.pageIndex - 1);
  }

  next(): void {
    this.goToPage(this.pageIndex + 1);
  }

  private emit(): void {
    this.pageChange.emit({
      pageIndex: this.pageIndex,
      pageSize: this.pageSize,
      totalElements: this.totalElements
    });
  }

  isEllipsis(page: number): boolean {
    return page === -1;
  }
}