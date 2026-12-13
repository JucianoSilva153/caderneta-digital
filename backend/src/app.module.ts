import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UserModule } from './user/user.module.js';
import { AuthModule } from './auth/auth.module.js';
import { StudentModule } from './student/student.module.js';
import { ClassModule } from './class-group/class-group.module.js';
import { GradeModule } from './grade/grade.module.js';
import { CourseModule } from './course/course.module.js';
import { ShiftModule } from './shift/shift.module.js';
import { IncidentModule } from './incident/incident.module.js';
import { MeasureModule } from './measure/measure.module.js';
import { StudentHistoryModule } from './student-history/student-history.module.js';
import { ContactModule } from './contact/contact.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { ReportModule } from './report/report.module.js';
import { MeetingsModule } from './meetings/meetings.module.js';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UserModule,
    AuthModule,
    StudentModule,
    ClassModule,
    GradeModule,
    CourseModule,
    ShiftModule,
    IncidentModule,
    MeasureModule,
    StudentHistoryModule,
    ContactModule,
    ReportsModule,
    ReportModule,
    MeetingsModule,
  ],
})
export class AppModule {}
