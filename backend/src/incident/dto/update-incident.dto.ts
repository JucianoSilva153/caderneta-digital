import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateIncidentDto } from './create-incident.dto.js';

export class UpdateIncidentDto extends PartialType(
  PickType(CreateIncidentDto, ['description', 'local', 'date', 'severity']),
) {}
