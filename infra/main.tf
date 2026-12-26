# AWS: the database (RDS Postgres) and email sending (SES).
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.6" }
  }
}
provider "aws" { region = var.region }

variable "region" { default = "ap-southeast-1" }
variable "email_domain" { type = string }
variable "instance_class" { default = "db.t4g.small" }
variable "multi_az" {
  default     = true
  description = "A standby copy in a second data centre. Roughly doubles the instance cost."
}
variable "render_ip_ranges" {
  type        = list(string)
  description = "Outbound IP ranges from Render: service page, Connect, Outbound."
  validation {
    condition     = !contains(var.render_ip_ranges, "0.0.0.0/0")
    error_message = "Never open the database to the whole internet."
  }
}

data "aws_vpc" "default" { default = true }

resource "aws_security_group" "db" {
  name   = "unsaidmind-db"
  vpc_id = data.aws_vpc.default.id
  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = var.render_ip_ranges
  }
}

# Refuse connections that aren't encrypted.
resource "aws_db_parameter_group" "pg" {
  name   = "unsaidmind-pg17"
  family = "postgres17"
  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }
}

resource "random_password" "db" {
  length  = 40
  special = false
}

resource "aws_db_instance" "main" {
  identifier                   = "unsaidmind"
  engine                       = "postgres"
  engine_version               = "17"
  instance_class               = var.instance_class
  allocated_storage            = 20
  max_allocated_storage        = 200
  storage_type                 = "gp3"
  storage_encrypted            = true
  db_name                      = "unsaidmind"
  username                     = "unsaidmind"
  password                     = random_password.db.result
  multi_az                     = var.multi_az
  publicly_accessible          = true # reachable only from render_ip_ranges
  vpc_security_group_ids       = [aws_security_group.db.id]
  parameter_group_name         = aws_db_parameter_group.pg.name
  backup_retention_period      = 14
  deletion_protection          = true
  skip_final_snapshot          = false
  final_snapshot_identifier    = "unsaidmind-final"
  performance_insights_enabled = true
}

resource "aws_sesv2_email_identity" "domain" { email_identity = var.email_domain }

# The website may send email from this domain and nothing else.
resource "aws_iam_user" "mailer" { name = "unsaidmind-mailer" }
resource "aws_iam_user_policy" "mailer" {
  user = aws_iam_user.mailer.name
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "ses:SendEmail", Resource = aws_sesv2_email_identity.domain.arn }]
  })
}
resource "aws_iam_access_key" "mailer" { user = aws_iam_user.mailer.name }

output "database_url" {
  sensitive = true
  value     = "postgres://unsaidmind:${random_password.db.result}@${aws_db_instance.main.endpoint}/unsaidmind?sslmode=verify-full"
}
output "mailer_key_id" { value = aws_iam_access_key.mailer.id }
output "mailer_secret" {
  sensitive = true
  value     = aws_iam_access_key.mailer.secret
}
output "dkim_cnames" {
  description = "Add these three to Cloudflare, DNS only."
  value       = [for t in aws_sesv2_email_identity.domain.dkim_signing_attributes[0].tokens : "${t}._domainkey.${var.email_domain} -> ${t}.dkim.amazonses.com"]
}
