import { Module } from '@nestjs/common'
import { config } from '../../../config'
import { PinterestDataService } from '../data-cube/pinterest-data.service'
import { BilibiliModule } from '../platforms/bilibili/bilibili.module'
import { ChannelSharedModule } from '../platforms/channel-shared.module'
import { MetaModule } from '../platforms/meta/meta.module'
import { PinterestModule } from '../platforms/pinterest/pinterest.module'
import { WxPlatModule } from '../platforms/wx-plat/wx-plat.module'
import { YoutubeModule } from '../platforms/youtube/youtube.module'
import { BilibiliDataService } from './bilibili-data.service'
import { DataCubeController } from './data-cube.controller'
import { FacebookDataService } from './facebook-data.service'
import { InstagramDataService } from './instagram.service'
import { ThreadsDataService } from './threads.service'
import { WxGzhDataService } from './wx-gzh-data.service'
import { YoutubeDataService } from './youtube-data.service'

const enabledPlatforms = config.channel.enabledPlatforms || []

function isEnabled(platform: string): boolean {
  return enabledPlatforms.includes(platform)
}

@Module({
  imports: [
    ChannelSharedModule,
    ...(isEnabled('bilibili') ? [BilibiliModule] : []),
    ...(isEnabled('facebook') || isEnabled('instagram') || isEnabled('threads') || isEnabled('linkedin') ? [MetaModule] : []),
    ...(isEnabled('youtube') ? [YoutubeModule] : []),
    ...(isEnabled('wxPlat') ? [WxPlatModule] : []),
    ...(isEnabled('pinterest') ? [PinterestModule] : []),
  ],
  controllers: [DataCubeController],
  providers: [
    ...(isEnabled('bilibili') ? [BilibiliDataService] : []),
    ...(isEnabled('facebook') ? [FacebookDataService] : []),
    ...(isEnabled('instagram') ? [InstagramDataService] : []),
    ...(isEnabled('threads') ? [ThreadsDataService] : []),
    ...(isEnabled('youtube') ? [YoutubeDataService] : []),
    ...(isEnabled('wxPlat') ? [WxGzhDataService] : []),
    ...(isEnabled('pinterest') ? [PinterestDataService] : []),
  ],
  exports: [
    ...(isEnabled('bilibili') ? [BilibiliDataService] : []),
    ...(isEnabled('facebook') ? [FacebookDataService] : []),
    ...(isEnabled('instagram') ? [InstagramDataService] : []),
    ...(isEnabled('threads') ? [ThreadsDataService] : []),
    ...(isEnabled('youtube') ? [YoutubeDataService] : []),
    ...(isEnabled('wxPlat') ? [WxGzhDataService] : []),
    ...(isEnabled('pinterest') ? [PinterestDataService] : []),
  ],
})
export class DataCubeModule {}
