import { Module } from '@nestjs/common'
import { AccountType } from '@yikart/common'
import { config } from '../../../config'
import { BilibiliModule } from './bilibili/bilibili.module'
import { BilibiliService } from './bilibili/bilibili.service'
import { ChannelSharedModule } from './channel-shared.module'
import { DouyinModule } from './douyin/douyin.module'
import { DouyinService } from './douyin/douyin.service'
import { DumpAvatarConsumer } from './dump-avatar.consumer'
import { GoogleBusinessModule } from './google-business/google-business.module'
import { GoogleBusinessService } from './google-business/google-business.service'
import { KwaiModule } from './kwai/kwai.module'
import { KwaiService } from './kwai/kwai.service'
import { FacebookService } from './meta/facebook.service'
import { InstagramService } from './meta/instagram.service'
import { LinkedinService } from './meta/linkedin.service'
import { MetaModule } from './meta/meta.module'
import { ThreadsService } from './meta/threads.service'
import { PinterestModule } from './pinterest/pinterest.module'
import { PinterestService } from './pinterest/pinterest.service'
import { PlatformService } from './platforms.service'
import { TiktokModule } from './tiktok/tiktok.module'
import { TiktokService } from './tiktok/tiktok.service'
import { TwitterModule } from './twitter/twitter.module'
import { TwitterService } from './twitter/twitter.service'
import { WxPlatModule } from './wx-plat/wx-plat.module'
import { XiaohongshuModule } from './xiaohongshu/xiaohongshu.module'
import { XiaohongshuService } from './xiaohongshu/xiaohongshu.service'
import { YoutubeModule } from './youtube/youtube.module'
import { YoutubeService } from './youtube/youtube.service'

const enabledPlatforms = config.channel.enabledPlatforms || []

function isEnabled(platform: string): boolean {
  return enabledPlatforms.includes(platform)
}

@Module({
  imports: [
    ChannelSharedModule,
    ...(isEnabled('bilibili') ? [BilibiliModule] : []),
    ...(isEnabled('kwai') ? [KwaiModule] : []),
    ...(isEnabled('youtube') ? [YoutubeModule] : []),
    ...(isEnabled('facebook') || isEnabled('instagram') || isEnabled('threads') || isEnabled('linkedin') ? [MetaModule] : []),
    ...(isEnabled('pinterest') ? [PinterestModule] : []),
    ...(isEnabled('tiktok') ? [TiktokModule] : []),
    ...(isEnabled('twitter') ? [TwitterModule] : []),
    ...(isEnabled('wxPlat') ? [WxPlatModule] : []),
    ...(isEnabled('xiaohongshu') ? [XiaohongshuModule] : []),
    ...(isEnabled('douyin') ? [DouyinModule] : []),
    ...(isEnabled('googleBusiness') ? [GoogleBusinessModule] : []),
  ],
  controllers: [],
  providers: [
    PlatformService,
    DumpAvatarConsumer,
    {
      provide: 'CHANNEL_PROVIDERS',
      useFactory: (
        bilibili?: BilibiliService,
        kwai?: KwaiService,
        youtube?: YoutubeService,
        facebook?: FacebookService,
        instagram?: InstagramService,
        threads?: ThreadsService,
        tiktok?: TiktokService,
        twitter?: TwitterService,
        pinterest?: PinterestService,
        linkedin?: LinkedinService,
        douyin?: DouyinService,
        xiaohongshu?: XiaohongshuService,
        googleBusiness?: GoogleBusinessService,
      ) => {
        const providers: Record<string, any> = {}
        if (isEnabled('bilibili') && bilibili) providers[AccountType.BILIBILI] = bilibili
        if (isEnabled('kwai') && kwai) providers[AccountType.KWAI] = kwai
        if (isEnabled('youtube') && youtube) providers[AccountType.YOUTUBE] = youtube
        if (isEnabled('facebook') && facebook) providers[AccountType.FACEBOOK] = facebook
        if (isEnabled('instagram') && instagram) providers[AccountType.INSTAGRAM] = instagram
        if (isEnabled('threads') && threads) providers[AccountType.THREADS] = threads
        if (isEnabled('tiktok') && tiktok) providers[AccountType.TIKTOK] = tiktok
        if (isEnabled('twitter') && twitter) providers[AccountType.TWITTER] = twitter
        if (isEnabled('pinterest') && pinterest) providers[AccountType.PINTEREST] = pinterest
        if (isEnabled('linkedin') && linkedin) providers[AccountType.LINKEDIN] = linkedin
        if (isEnabled('douyin') && douyin) providers[AccountType.Douyin] = douyin
        if (isEnabled('xiaohongshu') && xiaohongshu) providers[AccountType.Xhs] = xiaohongshu
        if (isEnabled('googleBusiness') && googleBusiness) providers[AccountType.GOOGLE_BUSINESS] = googleBusiness
        return providers
      },
      inject: [
        BilibiliService,
        KwaiService,
        YoutubeService,
        FacebookService,
        InstagramService,
        ThreadsService,
        TiktokService,
        TwitterService,
        PinterestService,
        LinkedinService,
        DouyinService,
        XiaohongshuService,
        GoogleBusinessService,
      ],
    },
  ],
  exports: [ChannelSharedModule, PlatformService],
})
export class PlatModule {}
