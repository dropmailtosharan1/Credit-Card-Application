import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserFormDialogData, UserFormValue, UserRole, UserStatus } from '../../../../shared/models/user.model';
 
@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormComponent {
  private readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<UserFormComponent, UserFormValue>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);
 
  protected readonly isEdit = this.data.user !== null;
  protected readonly roles = this.data.roles;
  protected readonly statuses = this.data.statuses;
 
  protected readonly form = this.fb.group({
    name: this.fb.control(this.data.user?.name ?? '', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
    ]),
    email: this.fb.control(this.data.user?.email ?? '', [Validators.required, Validators.email]),
    role: this.fb.control<UserRole>(this.data.user?.role ?? this.data.roles[0]),
    status: this.fb.control<UserStatus>(this.data.user?.status ?? this.data.statuses[0]),
  });
 
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue());
  }
}
 
 