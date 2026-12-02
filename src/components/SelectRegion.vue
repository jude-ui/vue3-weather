<template>
  <div
    class="dimmed_layer"></div>
  <div
    @click.self="closePopup()"
    class="region_layer">
    <div class="inner_layer">
      <div class="layer_head">
        <strong class="tit_region">지역 선택</strong>
        <div class="group_navi">
          <button
            @click="backToSi()"
            type="button"
            class="btn_navi"
            :class="{on: siTargetIdx > -1}"
            :disabled="siTargetIdx < 0">
            {{ txtSi }}
          </button>
          <span class="txt_divide">&gt;</span>
          <button
            @click="backToGu()"
            type="button"
            class="btn_navi"
            :class="{on: guTargetIdx > -1}"
            :disabled="guTargetIdx < 0">
            {{ txtGu }}
          </button>
          <span class="txt_divide">&gt;</span>
          <button
            type="button"
            class="btn_navi"
            :class="{on: dongTargetIdx > -1}"
            :disabled="dongTargetIdx < 0">
            {{ txtDong }}
          </button>
        </div>
      </div>
      <div class="layer_body">
        <ul
          v-if="activeSi"
          class="list_region">
          <li
            v-for="(region, idx) in regions"
            :key="region.key"
            :class="{on: idx === siTargetIdx}"
            @click="selectSi(region, idx)">
            <button
              type="button"
              class="btn_region">
              {{ region.key }}
            </button>
          </li>
        </ul>
        <ul
          v-if="activeGu"
          class="list_region">
          <li>
            <button
              class="btn_region fst"
              @click="backToSi()">
              ↑ 상위
            </button>
          </li>
          <li
            v-for="(region, idx) in arrGu"
            :key="region.key"
            :class="{on: idx === guTargetIdx}"
            @click="selectGu(region, idx)">
            <button
              type="button"
              class="btn_region">
              {{ region.key }}
            </button>
          </li>
        </ul>
        <ul
          v-if="activeDong"
          class="list_region">
          <li>
            <button
              class="btn_region fst"
              @click="backToGu()">
              ↑ 상위
            </button>
          </li>
          <li
            v-for="(region, idx) in arrDong"
            :key="region.key"
            :class="{on: idx === dongTargetIdx}"
            @click="selectDong(region, idx)">
            <button
              type="button"
              class="btn_region">
              {{ region.key }}
            </button>
          </li>
        </ul>
        <button
          type="button"
          class="btn_select"
          :disabled="dongTargetIdx < 0"
          @click="updateWeather('search')">
          조회
        </button>
      </div>
      <div class="layer_foot">
        <button
          @click="closePopup()"
          type="button"
          class="btn_close">
          닫기
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import { useWeatherStore } from '~/store/weather'
import { useRegionStore } from '~/store/region'

export default {
  data() {
    return {
      siTargetIdx: -1,
      guTargetIdx: -1,
      dongTargetIdx: -1,
      txtSi: '시/도',
      txtGu: '구/군',
      txtDong: '읍/면/동',
      activeSi: true,
      activeGu: false,
      activeDong: false,
      arrGu: [],
      arrDong: [],
    }
  },
  created() {
    this.screenFixed()
  },
  computed: {
    ...mapState(useWeatherStore, [
      'yOffset',
    ]),
    ...mapState(useRegionStore, [
      'regions'
    ]),
  },
  methods: {
    ...mapActions(useWeatherStore, [
      'updateState',
      'screenFixedRemove',
      'updateWeather',
    ]),
    screenFixed() {
      this.updateState({
        fixedClass: true,
        yOffset: window.pageYOffset,
      })
      if (this.yOffset > 0) {
        this.updateState({
          fixedStyle: `top: -${this.yOffset}px`
        })
      }
    },
    
    selectSi(region, idx) {
      // 시 데이터 클릭
      this.siTargetIdx = idx
      this.activeSi = false
      this.activeGu = true
      this.arrGu = region.children
      this.txtSi = region.key
      this.updateState({ tempSi: region.key }) // 선택한 시 데이터
    },
    selectGu(region, idx) {
      // 구 데이터 클릭
      this.guTargetIdx = idx
      this.activeGu = false
      this.activeDong = true
      this.arrDong = region.children
      this.txtGu = region.key
      this.updateState({ tempGu: region.key }) // 선택한 구 데이터
    },
    selectDong(region, idx) {
      // 동 데이터 클릭
      this.dongTargetIdx = idx
      this.txtDong = region.key
      this.updateState({
        tempDong: region.key, // 선택한 동 데이터
        tempPosRegion: region.value // 최종 동 좌표값 할당
      })
    },

    backToSi() {
      this.backToGu()
      this.txtSi = '시/도'
      this.activeSi = true
      this.activeGu = false
      this.siTargetIdx = -1
    },
    backToGu() {
      this.txtGu = '구/군'
      this.txtDong = '읍/면/동'
      this.activeDong = false
      this.activeGu = true
      this.guTargetIdx = -1
      this.dongTargetIdx = -1
    },

    closePopup() {
      this.backToSi()
      this.updateState({
        tempSi: '',
        tempGu: '',
        tempDong: '',
        tempPosRegion: {},
        active_region: false,
      })
      this.screenFixedRemove()
    }
  }
}
</script>