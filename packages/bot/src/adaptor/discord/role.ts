import type { Client } from 'discord.js';

import type { Snowflake } from '../../model/id.js';
import type { RoleIcon, RoleRepository, RoleStats } from '../../model/role.js';
import type { RoleManager } from '../../service/kawaemon-has-all-roles.js';

export class DiscordRoleManager implements RoleManager, RoleRepository {
  constructor(
    private readonly client: Client,
    private readonly guildId: Snowflake
  ) {}

  async addRole(targetMember: Snowflake, newRoleId: Snowflake): Promise<void> {
    const guild = await this.client.guilds.fetch(this.guildId);
    if (!guild.available) {
      throw new Error('guild unavailable');
    }
    const member = await guild.members.fetch(targetMember);
    await member.roles.add(newRoleId);
  }

  async removeRole(
    targetMember: Snowflake,
    removingRoleId: Snowflake
  ): Promise<void> {
    const guild = await this.client.guilds.fetch(this.guildId);
    if (!guild.available) {
      throw new Error('guild unavailable');
    }
    const member = await guild.members.fetch(targetMember);
    await member.roles.remove(removingRoleId);
  }

  async createRole(
    roleName: string,
    roleColor: string,
    createSenderName: string
  ): Promise<void> {
    const guild = await this.client.guilds.fetch(this.guildId);
    if (!guild.available) {
      throw new Error('guild unavailable');
    }

    const { roles } = guild;
    await roles.create({
      name: roleName,
      colors: {
        primaryColor: `#${roleColor}`,
      },
      reason: `"${createSenderName}" に頼まれたよ`
    });
  }

  async fetchStats(roleId: string): Promise<RoleStats | null> {
    const guild = await this.client.guilds.fetch(this.guildId);
    if (!guild.available) {
      throw new Error('guild unavailable');
    }
    const role = await guild.roles.fetch(roleId);
    if (!role) {
      return null;
    }
    const icon: RoleIcon | undefined = role.unicodeEmoji
      ? ({
          isUnicode: true,
          emoji: role.unicodeEmoji
        } as const)
      : role.icon
        ? ({
            isUnicode: false,
            hash: role.icon
          } as const)
        : undefined;
    return {
      color: role.colors.primaryColor.toString(16).padStart(6, '0'),
      createdAt: role.createdAt,
      icon,
      numOfMembersBelonged: role.members.size,
      position: role.rawPosition
    };
  }
}
